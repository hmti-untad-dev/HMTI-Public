"use client";

import {
  FieldDescription,
  FieldLabel,
  useDocumentInfo,
  useField,
  useFormFields,
} from "@payloadcms/ui";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { type Focus, focusCrop, hasFocus, zoomForFace } from "@/lib/focus";
import { groupLayout } from "@/lib/group-photo";

type Face = { x: number; y: number; w: number; h: number };
type Photo = {
  id: number;
  url: string;
  width: number;
  height: number;
  filesize?: number;
};
/** Orang lain yang memakai foto yang sama (dari data Anggota atau foto khusus di Keanggotaan). */
type Other = {
  key: string;
  personId: number | null;
  name: string;
  detail: string;
  focus: Focus | null;
  href: string;
};
type Props = {
  path: string;
  photoField: string;
  field: { label?: string; admin?: { description?: string } };
};

const round = (n: number) => Math.round(n * 10) / 10;
const idOf = (v: unknown) =>
  (v && typeof v === "object"
    ? (v as { id?: number }).id
    : (v as number | undefined)) ?? null;
const firstName = (n: string) => n.split(/\s+/)[0] ?? n;
const inside = (f: Focus | null, b: Face) =>
  hasFocus(f) &&
  f.x! >= b.x - b.w * 0.25 &&
  f.x! <= b.x + b.w * 1.25 &&
  f.y! >= b.y - b.h * 0.25 &&
  f.y! <= b.y + b.h * 1.25;

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const r = await fetch(url, { credentials: "include" });
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  }
}

/**
 * Pemilih fokus foto. Wajah di foto dideteksi otomatis (face-api, model tiny face detector di public/models/face,
 * berjalan di browser admin saja) dan diberi nomor dari kiri ke kanan. Klik wajah orang ini, atau titik mana pun
 * di foto, lalu atur perbesaran. Pratinjau memakai hitungan yang sama dengan potret di situs.
 *
 * Foto bersama: bila foto yang sama dipakai orang lain (dipilih ulang dari Media atau diunggah lagi), wajah yang
 * sudah ditandai orang lain diberi nama, dan pratinjau "foto bersama" menunjukkan sorotan seperti di situs.
 */
export function FocusPicker({ path, photoField, field }: Props) {
  const { id: docId, collectionSlug } = useDocumentInfo();
  const photoValue = useFormFields(([fields]) => fields[photoField]?.value);
  const personValue = useFormFields(([fields]) => fields.person?.value);
  const fx = useField<number | null>({ path: `${path}.x` });
  const fy = useField<number | null>({ path: `${path}.y` });
  const fz = useField<number | null>({ path: `${path}.zoom` });
  const focus = { x: fx.value, y: fy.value, zoom: fz.value };

  const [photo, setPhoto] = useState<Photo | null>(null);
  const [faces, setFaces] = useState<Face[] | null>(null);
  const [others, setOthers] = useState<Other[]>([]);
  const [status, setStatus] = useState("");
  const imgRef = useRef<HTMLImageElement>(null);
  const autoRan = useRef<string | null>(null);

  const photoId = idOf(photoValue);
  const selfPerson =
    collectionSlug === "people" ? Number(docId) || null : idOf(personValue);

  useEffect(() => {
    setPhoto(null);
    setFaces(null);
    setOthers([]);
    setStatus("");
    if (!photoId) return;
    let alive = true;
    void getJson<Photo>(`/api/media/${photoId}?depth=0`).then((m) => {
      if (alive && m?.url && m.width && m.height)
        setPhoto({
          id: m.id,
          url: m.url,
          width: m.width,
          height: m.height,
          filesize: m.filesize,
        });
    });
    return () => {
      alive = false;
    };
  }, [photoId]);

  // Cari pemakai lain foto ini: media yang sama, atau berkas sama yang diunggah ulang (ukuran dan dimensi identik).
  useEffect(() => {
    if (!photo) return;
    let alive = true;
    (async () => {
      const q = new URLSearchParams({ depth: "0", limit: "20" });
      if (photo.filesize) {
        q.set("where[filesize][equals]", String(photo.filesize));
        q.set("where[width][equals]", String(photo.width));
        q.set("where[height][equals]", String(photo.height));
      } else q.set("where[id][equals]", String(photo.id));
      const media = await getJson<{ docs: { id: number }[] }>(
        `/api/media?${q}`,
      );
      const ids = media?.docs.map((d) => d.id).join(",") || String(photo.id);
      type PersonDoc = { id: number; name: string; photoFocus?: Focus | null };
      type MemberDoc = {
        id: number;
        title?: string;
        person?: PersonDoc | number;
        photoFocus?: Focus | null;
      };
      const [people, members] = await Promise.all([
        getJson<{ docs: PersonDoc[] }>(
          `/api/people?where[photo][in]=${ids}&depth=0&limit=50`,
        ),
        getJson<{ docs: MemberDoc[] }>(
          `/api/memberships?where[photoOverride][in]=${ids}&depth=1&limit=50`,
        ),
      ]);
      const list: Other[] = [
        ...(people?.docs ?? []).map((p) => ({
          key: `people-${p.id}`,
          personId: p.id,
          name: p.name,
          detail: "foto di data Anggota",
          focus: hasFocus(p.photoFocus) ? p.photoFocus : null,
          href: `/admin/collections/people/${p.id}`,
        })),
        ...(members?.docs ?? []).map((m) => {
          const person = typeof m.person === "object" ? m.person : null;
          return {
            key: `memberships-${m.id}`,
            personId: person?.id ?? (m.person as number) ?? null,
            name: person?.name ?? m.title ?? `Keanggotaan #${m.id}`,
            detail:
              m.title?.split(" · ").slice(1).join(" · ") ||
              "foto khusus periode",
            focus: hasFocus(m.photoFocus) ? m.photoFocus : null,
            href: `/admin/collections/memberships/${m.id}`,
          };
        }),
      ].filter(
        (o) =>
          o.key !== `${collectionSlug}-${docId}` &&
          (selfPerson == null || o.personId !== selfPerson),
      );
      if (alive) setOthers(list);
    })();
    return () => {
      alive = false;
    };
  }, [photo, collectionSlug, docId, selfPerson]);

  const detect = useCallback(async () => {
    const img = imgRef.current;
    if (!img || !photo) return;
    setStatus("Mencari wajah di foto…");
    try {
      if (!img.complete)
        await new Promise((r) =>
          img.addEventListener("load", r, { once: true }),
        );
      const faceapi = await import("@vladmandic/face-api");
      if (!faceapi.nets.tinyFaceDetector.isLoaded)
        await faceapi.nets.tinyFaceDetector.loadFromUri("/models/face");
      const found = await faceapi.detectAllFaces(
        img,
        new faceapi.TinyFaceDetectorOptions({
          inputSize: 608,
          scoreThreshold: 0.35,
        }),
      );
      const list = found
        .map((d) => ({
          x: (d.box.x / img.naturalWidth) * 100,
          y: (d.box.y / img.naturalHeight) * 100,
          w: (d.box.width / img.naturalWidth) * 100,
          h: (d.box.height / img.naturalHeight) * 100,
        }))
        .sort((a, b) => a.x - b.x);
      setFaces(list);
      setStatus(
        list.length === 0
          ? "Tidak ada wajah yang dikenali. Klik langsung pada wajah orang ini di foto."
          : list.length === 1
            ? "1 wajah ditemukan. Klik kotaknya untuk memusatkan potret ke wajah ini."
            : `${list.length} wajah ditemukan, dinomori dari kiri. Klik kotak wajah orang ini.`,
      );
    } catch {
      setStatus(
        "Pencarian wajah gagal dimuat. Klik langsung pada wajah orang ini di foto.",
      );
    }
  }, [photo]);

  // Deteksi berjalan sendiri sekali per foto selama fokus belum diatur (hanya menandai wajah, tidak mengubah isian).
  useEffect(() => {
    if (!photo || hasFocus(focus) || autoRan.current === photo.url) return;
    autoRan.current = photo.url;
    void detect();
  }, [photo, detect]); // eslint-disable-line react-hooks/exhaustive-deps

  function setPoint(x: number, y: number, zoom?: number) {
    fx.setValue(round(x));
    fy.setValue(round(y));
    if (zoom !== undefined) fz.setValue(zoom);
    else if (!fz.value) fz.setValue(1.6);
  }

  function pickFace(f: Face, i: number) {
    if (!photo) return;
    setPoint(
      f.x + f.w / 2,
      f.y + f.h * 0.55,
      zoomForFace(photo.width, photo.height, f.h),
    );
    const owner = others.find((o) => inside(o.focus, f));
    setStatus(
      owner
        ? `Wajah ${i + 1} sudah ditandai sebagai ${owner.name}. Bila keliru, pilih wajah lain; bila benar, perbaiki data ${firstName(owner.name)}.`
        : `Wajah ${i + 1} dipilih. Periksa pratinjau, lalu tekan Simpan.`,
    );
  }

  function onPhotoClick(e: React.MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    setPoint(
      ((e.clientX - r.left) / r.width) * 100,
      ((e.clientY - r.top) / r.height) * 100,
    );
    setStatus("Titik fokus dipindah. Periksa pratinjau, lalu tekan Simpan.");
  }

  function clear() {
    fx.setValue(null);
    fy.setValue(null);
    fz.setValue(null);
    setStatus("Fokus dihapus: potret memakai potongan tengah foto.");
  }

  const crop = photo ? focusCrop(photo.width, photo.height, 3, 4, focus) : null;
  const marked = useMemo(() => others.filter((o) => o.focus), [others]);

  // Pratinjau foto bersama: orang ini + orang lain yang sudah ditandai, dengan sorotan pada orang ini.
  const group = useMemo(() => {
    if (!photo || !hasFocus(focus) || marked.length === 0) return null;
    const items = [
      { key: "self", name: "Orang ini", focus: focus as Focus },
      ...marked.map((o) => ({
        key: o.key,
        name: firstName(o.name),
        focus: o.focus,
      })),
    ];
    const layout = groupLayout(items, photo.width, photo.height);
    return {
      layout,
      crop: focusCrop(photo.width, photo.height, 4, 5, layout.focus),
    };
  }, [photo, focus.x, focus.y, focus.zoom, marked]); // eslint-disable-line react-hooks/exhaustive-deps

  const steps = [
    { done: Boolean(photoId), text: "Pilih foto di kolom di atas" },
    { done: hasFocus(focus), text: "Klik wajah orang ini di foto" },
    { done: false, text: "Periksa pratinjau, lalu tekan Simpan" },
  ];

  return (
    <div className="field-type hm-focus">
      <FieldLabel label={field.label ?? "Fokus foto"} path={path} />
      {photoId ? (
        <ol className="hm-checklist" aria-label="Langkah mengatur fokus foto">
          {steps.map((s, i) => (
            <li key={s.text} className={s.done ? "is-done" : ""}>
              <span aria-hidden="true">{s.done ? "✓" : i + 1}</span>
              {s.text}
            </li>
          ))}
        </ol>
      ) : null}

      {!photoId ? (
        <p className="hm-empty">
          {photoField === "photo"
            ? "Belum ada foto. Setelah foto dipilih, wajah di foto dicari otomatis."
            : "Tidak ada foto khusus: potret memakai foto dan fokus dari data Anggota. Isi foto khusus di atas hanya bila periode ini memakai foto lain."}
        </p>
      ) : !photo ? (
        <p className="hm-empty">Memuat foto…</p>
      ) : (
        <div className="hm-focus__body">
          <div>
            <div
              className="hm-focus__photo"
              onClick={onPhotoClick}
              role="presentation"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img ref={imgRef} src={photo.url} alt="" draggable={false} />
              {faces?.map((f, i) => {
                const owner = others.find((o) => inside(o.focus, f));
                const mine = inside(focus, f);
                return (
                  <button
                    key={`${f.x}-${f.y}`}
                    type="button"
                    className={`hm-focus__face${owner && !mine ? " is-taken" : ""}${mine ? " is-mine" : ""}`}
                    style={{
                      left: `${f.x}%`,
                      top: `${f.y}%`,
                      width: `${f.w}%`,
                      height: `${f.h}%`,
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      pickFace(f, i);
                    }}
                    aria-label={`Wajah ${i + 1} dari kiri${owner ? `, sudah ditandai sebagai ${owner.name}` : ""}`}
                  >
                    <span>
                      {i + 1}
                      {mine
                        ? " · orang ini"
                        : owner
                          ? ` · ${firstName(owner.name)}`
                          : ""}
                    </span>
                  </button>
                );
              })}
              {/* Tanda orang lain yang wajahnya tidak terdeteksi (diklik manual) */}
              {marked
                .filter((o) => !faces?.some((f) => inside(o.focus, f)))
                .map((o) => (
                  <span
                    key={o.key}
                    className="hm-focus__pin"
                    style={{ left: `${o.focus!.x}%`, top: `${o.focus!.y}%` }}
                  >
                    {firstName(o.name)}
                  </span>
                ))}
              {hasFocus(focus) && (
                <span
                  className="hm-focus__dot"
                  style={{ left: `${focus.x}%`, top: `${focus.y}%` }}
                  aria-hidden="true"
                />
              )}
            </div>

            {others.length > 0 && (
              <div className="hm-focus__shared">
                <p>
                  <strong>Foto bersama.</strong> Foto ini juga dipakai oleh{" "}
                  {others.length} orang lain. Di halaman Kepengurusan, foto
                  tampil utuh dengan nama tiap orang, dan orang yang sedang
                  dipilih disorot.
                </p>
                <ul>
                  {others.map((o) => (
                    <li key={o.key}>
                      <a href={o.href}>{o.name}</a>
                      <span>{o.detail}</span>
                      <span className={o.focus ? "hm-ok" : "hm-warn"}>
                        {o.focus
                          ? "wajah sudah ditandai"
                          : "wajah belum ditandai"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="hm-focus__side">
            <p className="hm-eyebrow">Pratinjau potret</p>
            <div className="hm-focus__preview">
              {crop && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photo.url}
                  alt=""
                  style={{
                    left: `${(crop.dx / 3) * 100}%`,
                    top: `${(crop.dy / 4) * 100}%`,
                    width: `${(crop.dw / 3) * 100}%`,
                    height: `${(crop.dh / 4) * 100}%`,
                  }}
                />
              )}
            </div>
            <label className="hm-focus__zoom">
              <span>
                Perbesaran{" "}
                {hasFocus(focus) ? `${(focus.zoom ?? 1).toFixed(1)}×` : ""}
              </span>
              <input
                type="range"
                min={1}
                max={6}
                step={0.1}
                disabled={!hasFocus(focus)}
                value={focus.zoom ?? 1}
                onChange={(e) => fz.setValue(Number(e.target.value))}
              />
            </label>

            {group && (
              <>
                <p className="hm-eyebrow hm-focus__group-title">
                  Pratinjau foto bersama
                </p>
                <div className="hm-focus__group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.url}
                    alt=""
                    style={{
                      left: `${(group.crop.dx / 4) * 100}%`,
                      top: `${(group.crop.dy / 5) * 100}%`,
                      width: `${(group.crop.dw / 4) * 100}%`,
                      height: `${(group.crop.dh / 5) * 100}%`,
                    }}
                  />
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    {group.layout.spots
                      .filter((s) => s.item.key !== "self")
                      .map((s) => (
                        <polygon key={s.item.key} points={s.cell} />
                      ))}
                  </svg>
                  {group.layout.spots.map((s) => (
                    <span
                      key={s.item.key}
                      className={`hm-focus__tag${s.item.key === "self" ? " is-self" : ""}`}
                      style={{ left: `${s.x}%`, top: `${s.y + s.face}%` }}
                    >
                      {s.item.name}
                    </span>
                  ))}
                </div>
              </>
            )}

            <div className="hm-focus__actions">
              <button
                type="button"
                className="hm-btn hm-btn--ghost"
                onClick={() => void detect()}
              >
                Cari wajah lagi
              </button>
              {hasFocus(focus) && (
                <button
                  type="button"
                  className="hm-help-inline"
                  onClick={clear}
                >
                  Hapus fokus
                </button>
              )}
            </div>
            {status && (
              <p className="hm-focus__status" aria-live="polite">
                {status}
              </p>
            )}
          </div>
        </div>
      )}
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  );
}

import { Link } from "@tanstack/react-router";
import { useState, useId } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  Share2,
  ChevronDown,
} from "lucide-react";
import { formatPrice } from "@/lib/cart";
import { rashiCatalogue, findRashi } from "@/data/rashi-catalogue";
import { pieces, stories, mulank } from "@/data/sankalp";
import { CataloguePhoto } from "./CataloguePhoto";
import "@/guide.css";

async function createCard(
  title: string,
  word: string,
  slug: string,
  line: string,
) {
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1920;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error();
  const photo = new Image();
  photo.src = "/images/originals/" + slug + "-1-960.webp";
  await photo.decode();
  ctx.fillStyle = "#32170f";
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = "#b48d52";
  ctx.lineWidth = 2;
  ctx.strokeRect(55, 55, 970, 1810);
  ctx.fillStyle = "#fff9f0";
  ctx.textAlign = "center";
  function draw(font: string, text: string, y: number) {
    ctx!.font = font;
    ctx!.fillText(text, 540, y, 840);
  }
  draw("64px Georgia", "Pashan", 198);
  draw("28px Arial", "M Y   I N T E N T I O N", 290);
  ctx.save();
  ctx.beginPath();
  ctx.arc(540, 690, 330, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(
    photo,
    0,
    (photo.naturalHeight - photo.naturalWidth) / 2,
    photo.naturalWidth,
    photo.naturalWidth,
    210,
    360,
    660,
    660,
  );
  ctx.restore();
  ctx.fillStyle = "#ef7b2d";
  draw("110px Georgia", title, 1224);
  ctx.fillStyle = "#fff9f0";
  draw("italic 90px Georgia", word, 1360);
  ctx.font = "46px Georgia";
  let current = "",
    y = 1486;
  for (const next of line.split(" ")) {
    if (ctx.measureText(current + next).width > 830) {
      ctx.fillText(current.trim(), 540, y);
      y += 61;
      current = "";
    }
    current += next + " ";
  }
  ctx.fillText(current.trim(), 540, y);
  draw("26px Arial", "W E A R   Y O U R   I N T E N T I O N", 1770);
  return new Promise<Blob>((resolve, reject) =>
    c.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error())),
      "image/png",
    ),
  );
}

function ShareCard({
  title,
  stone,
  slug,
  note,
}: {
  title: string;
  stone: string;
  slug: string;
  note: string;
}) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(share: boolean) {
    if (busy) return;
    setMessage("");
    setBusy(true);
    try {
      const blob = await createCard(title, stone, slug, note);
      const file = new File([blob], "Pashan-" + slug + ".png", {
        type: "image/png",
      });
      if (share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "My Pashan intention" });
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.append(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      setMessage(
        share
          ? "Sharing is unavailable here. Your card was downloaded instead."
          : "Your 9:16 card is ready to use in a Story or Reel.",
      );
    } catch (e) {
      if ((e as Error).name !== "AbortError")
        setMessage("Couldn’t save the card. Try again or take a screenshot.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="sg-share">
      <button type="button" disabled={busy} onClick={() => save(false)}>
        <Download size={15} />
        Save card
      </button>
      <button type="button" disabled={busy} onClick={() => save(true)}>
        <Share2 size={15} />
        Share
      </button>
      {message && <small role="status">{message}</small>}
    </div>
  );
}

// Stroke paths give the twelve signs a consistent engraved finish across emoji fonts.
const glyphs = [
  "M4 11C-1 3 10 -3 12 11C14 -3 25 3 20 11M12 10V22",
  "M2 2Q12 17 22 2M12 9a6.6 6.6 0 1 0 .01 0",
  "M4 3Q12 6 20 3M4 21Q12 18 20 21M8 5V19M16 5V19",
  "M22 7Q12 0 4 7M7 6a3.5 3.5 0 1 0 .01 0M2 17Q12 24 20 17M17 11a3.5 3.5 0 1 0 .01 0",
  "M6 11a4 4 0 1 0 .01 0M9 12C3 -1 22 -1 17 11S18 24 22 18",
  "M2 5Q4 1 5 6V17M5 7Q9 0 10 6V17M10 7Q15 0 15 7V16Q15 21 22 22M15 12C23 -3 25 18 11 22",
  "M2 19H22M2 15H9C1 3 23 3 15 15H22",
  "M2 5Q4 1 5 6V18M5 7Q9 0 10 6V18M10 7Q15 0 15 7V16Q15 20 22 19M19 16L22 19L19 22",
  "M3 21L21 3M12 3H21V12M4 9L15 20",
  "M1 5Q4 2 6 6L8 17Q11 -5 13 9C21 31 29 9 18 14Q16 15 11 22",
  "M1 10L6 6L9 10L14 6L17 10L22 6M1 18L6 14L9 18L14 14L17 18L22 14",
  "M5 2Q14 12 5 22M19 2Q10 12 19 22M4 12H20",
];

const signNotes = {
  aries:
    "For the courage to start, wear the warm stripes of Tiger Eye on your first day.",
  taurus:
    "When you want to stay with one task, let the smooth grey beads mark the start.",
  gemini:
    "For your next experiment, let the green beads remind you to stay curious.",
  cancer:
    "A mix of colours for the different people you make time for. Pick one to call today.",
  leo: "Let the gold flecks remind you of a goal worth sharing with someone you love.",
  virgo:
    "A simple row of polished beads for days when you want to finish one thing well.",
  libra:
    "Before the day fills up, let the violet beads remind you to keep a minute for yourself.",
  scorpio:
    "Feel the texture of one bead as you decide what you’re ready to leave behind.",
  sagittarius:
    "The fresh green is a reminder to try a new route through a familiar day.",
  capricorn:
    "Let a glint of gold mark each small step towards the goal you’re saving for.",
  aquarius:
    "Wear the shifting bands as a reminder to put your different idea on the table.",
  pisces:
    "A little violet on your wrist for the quiet moment before you pick up your phone.",
};
type GuideProps = {
  page?: boolean;
  sign?: string;
  onSignChange?: (slug?: string) => void;
};
export function StoneGuide({ page = false, sign, onSignChange }: GuideProps) {
  const [localSign, setSign] = useState<string>();
  const [day, setDay] = useState("");
  const id = useId();
  const selected = findRashi((onSignChange ? sign : localSign) ?? "");
  const choose = onSignChange ?? setSign;
  const number = mulank(Number(day));
  const slug = number?.[2] ?? selected?.suggestedStone;
  const piece = pieces.find((item) => item.slug === slug);
  const story = piece && stories[piece.slug];
  const title = [selected?.name, number && "Mulank " + number[0]]
    .filter(Boolean)
    .join(" · ");
  const Heading = page ? "h1" : "h2";
  const angle = selected ? rashiCatalogue.indexOf(selected) * 30 : 0;
  const note = number?.[3] ?? (selected && signNotes[selected.slug]);
  return (
    <section className="stone-guide" aria-labelledby={id} id="stone-guide">
      <div className="sg-inside">
        <div className="sg-form">
          <span className="ps-cap">Rashi &amp; numerology</span>
          <Heading id={id}>
            Which stone <em>feels like you?</em>
          </Heading>
          <p>
            Tap your Rashi on the wheel or choose your birth day for a bracelet
            pairing.
          </p>
          <div className="sg-fields">
            <label>
              Your Rashi
              <span>
                <select
                  value={selected?.slug ?? ""}
                  onChange={(e) => choose(e.target.value || undefined)}
                >
                  <option value="">Choose a sign</option>
                  {rashiCatalogue.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.name} · {s.hindi}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden size={16} />
              </span>
            </label>
            <label>
              Day of birth
              <span>
                <select value={day} onChange={(e) => setDay(e.target.value)}>
                  <option value="">Day (1–31)</option>
                  {Array.from({ length: 31 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden size={16} />
              </span>
            </label>
          </div>
          <div className="sg-result" aria-live="polite" aria-atomic="true">
            {piece && story ? (
              <div key={title} className="sg-answer">
                <span className="ps-cap">
                  {title}
                  {number && " · " + number[1]}
                </span>
                <h3>
                  {piece.stone} <em>for {story.word.toLowerCase()}</em>
                </h3>
                <p>{note}</p>
                <Link
                  className="ps-btn"
                  to="/products/$slug"
                  params={{ slug: piece.slug }}
                >
                  View bracelet · {formatPrice(piece.price)}{" "}
                  <ArrowRight size={17} />
                </Link>
                {selected && (
                  <Link
                    to="/rakhi/rashi/$slug"
                    params={{ slug: selected.slug }}
                    className="sg-cord"
                  >
                    {selected.name} Rakhi · ₹{selected.price} · Enquire{" "}
                    <ArrowUpRight size={15} />
                  </Link>
                )}
              </div>
            ) : (
              <Link to="/collections" className="ps-line">
                Browse all seven bracelets <ArrowRight size={15} />
              </Link>
            )}
          </div>
          {piece && story && (
            <ShareCard
              key={title}
              title={title}
              stone={piece.stone}
              slug={piece.slug}
              note={note ?? story.note}
            />
          )}
          <details>
            <summary>How we choose your bracelet</summary>
            <p>
              We pair each sign with a theme from our collection. For a birth
              number (Mulank), add the digits of the day until one remains. The
              28th gives 2 + 8 = 10, then 1 + 0 = 1.
            </p>
            <p>
              If you pick both, your number guides the gemstone and your sign
              selects the woven Rakhi. These are Pashan styling suggestions.
              Your birth day stays on this device and we don’t calculate your
              Moon sign.
            </p>
          </details>
          {!page && (
            <Link to="/rashi" hash="rashi-collection" className="sg-more">
              See all 12 Rashi Rakhis <ArrowRight size={15} />
            </Link>
          )}
        </div>
        <div
          className="sg-dial"
          aria-label="Choose a Rashi on the wheel"
          role="group"
        >
          <svg
            className="sg-brass"
            viewBox="0 0 400 400"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            <circle cx="200" cy="200" r="190" strokeWidth=".65" />
            <circle cx="200" cy="200" r="185" strokeDasharray="1 4" />
            <circle cx="200" cy="200" r="132" strokeWidth=".7" />
            <circle cx="200" cy="200" r="117" strokeWidth=".75" />
            <circle cx="200" cy="200" r="112" strokeWidth="2.5" />
            {glyphs.map((_, i) => (
              <g transform={"rotate(" + i * 30 + " 200 200)"} key={i}>
                <path
                  d="M200 15V68"
                  transform="rotate(15 200 200)"
                  strokeWidth=".65"
                />
                <path
                  d="M200 70 Q212 105 200 117 Q188 105 200 70Z"
                  transform="rotate(0 200 200) translate(0 50) scale(1 .28)"
                  strokeWidth="1.1"
                />
                <path d="M200 64L203 72L200 78L197 72Z" fill="currentColor" />
              </g>
            ))}
          </svg>
          <div
            className="sg-indicator"
            aria-hidden="true"
            style={{
              transform: "rotate(" + angle + "deg)",
              opacity: selected ? 1 : 0,
            }}
          >
            <i />
          </div>
          {rashiCatalogue.map((s, i) => (
            <button
              type="button"
              key={s.slug}
              style={{
                transform:
                  "rotate(" +
                  i * 30 +
                  "deg) translateY(-276%) rotate(" +
                  -i * 30 +
                  "deg)",
              }}
              aria-label={s.name + " · " + s.hindi}
              title={s.name + " · " + s.hindi}
              aria-pressed={selected?.slug === s.slug}
              onClick={() => choose(selected === s ? undefined : s.slug)}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d={glyphs[i]} />
              </svg>
            </button>
          ))}
          <div className="sg-centre" key={title}>
            {piece ? (
              <Link
                to="/products/$slug"
                params={{ slug: piece.slug }}
                aria-label={"See " + piece.stone + " bracelet"}
              >
                <CataloguePhoto
                  slug={piece.slug}
                  sizes="(max-width:600px) 52vw, 242px"
                />
              </Link>
            ) : (
              <img
                alt=""
                width="460"
                height="460"
                loading="lazy"
                src="/images/print/surya.webp"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

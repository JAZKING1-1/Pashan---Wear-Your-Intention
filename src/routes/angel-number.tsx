import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { ArrowRight, Download, Share2 } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import {
  numberFromDate,
  numbers,
  pieces,
  type NumberCard,
} from "@/data/sankalp";
import { pageHead } from "@/lib/discovery";
export const Route = createFileRoute("/angel-number")({
  head: () =>
    pageHead(
      "/angel-number",
      "Angel Number Finder | A Birthday Intention Card by Pashan",
      "Find your angel number using your date of birth or choose a repeating number from 111 to 999. Get a personal daily ritual and a free vertical card.",
    ),
  component: Finder,
});
async function createCard([number, word, slug, line]: NumberCard) {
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
    ctx!.fillText(text, 540, y);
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
  draw("218px Georgia", String(number), 1250);
  ctx.fillStyle = "#fff9f0";
  draw("italic 106px Georgia", word, 1382);
  ctx.font = "46px Georgia";
  let current = "",
    y = 1520;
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
function Finder() {
  const birthday = useRef<HTMLInputElement>(null);
  const [choice, pick] = useState<NumberCard | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const result = useRef<HTMLDivElement>(null);
  function show(card: NumberCard) {
    pick(card);
    setMessage("");
    requestAnimationFrame(() => {
      result.current?.focus({ preventScroll: true });
      result.current?.scrollIntoView({
        block: window.innerWidth < 760 ? "center" : "nearest",
      });
    });
  }
  async function save(share: boolean) {
    if (!choice || busy) return;
    setMessage("");
    setBusy(true);
    try {
      const blob = await createCard(choice);
      const file = new File([blob], "Pashan-" + choice[0] + ".png", {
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
  const product = pieces.find((p) => p.slug === choice?.[2]);
  return (
    <SiteLayout>
      <div className="ps-store">
        <section className="ps-numbers ps-wrap">
          <div>
            <span className="ps-cap">Pashan / Personal rituals</span>
            <h1>
              Find your <em>angel number</em>
            </h1>
            <p>
              Turn your birthday into a small intention for today. Your date
              stays on this device.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const n = numberFromDate(birthday.current?.value ?? "");
                const card = numbers.find((row) => row[0] === n);
                if (card) show(card);
                else setMessage("Choose a valid birthday from 1900 to today.");
              }}
            >
              <label htmlFor="birthday">Your date of birth</label>
              <input
                id="birthday"
                type="date"
                min="1900-01-01"
                required
                ref={birthday}
                onInput={() => {
                  pick(null);
                  setMessage("");
                }}
              />
              <button className="ps-btn">
                Reveal my number <ArrowRight size={17} />
              </button>
            </form>
            <p>Seeing a number everywhere? Pick it here.</p>
            <div className="ps-picks">
              {numbers.map((card) => (
                <button
                  key={card[0]}
                  aria-pressed={choice === card}
                  onClick={() => show(card)}
                >
                  {card[0]}
                </button>
              ))}
            </div>
            <details>
              <summary>How does Pashan work it out?</summary>
              <p>
                Add the digits of your birthday until one digit remains, then
                repeat it three times. For 12 May 2000, the sum is 10, then 1,
                giving 111. These are Pashan’s symbolic prompts for reflection.
                Your choices shape what happens next.
              </p>
            </details>
            {!choice && <p role="status">{message}</p>}
          </div>
          <div
            ref={result}
            tabIndex={-1}
            className="ps-result"
            aria-live="polite"
          >
            {choice && product ? (
              <>
                <div key={choice[0]} className="ps-reveal">
                  <span className="ps-cap">Your intention</span>
                  <h2>{choice[0]}</h2>
                  <em>{choice[1]}</em>
                  <p>{choice[3]}</p>
                  <Link to="/products/$slug" params={{ slug: product.slug }}>
                    <img src={product.image} alt="" />
                    <span>Explore {product.stone}</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
                <div className="ps-download">
                  <button disabled={busy} onClick={() => save(false)}>
                    <Download size={17} />
                    Save card
                  </button>
                  <button disabled={busy} onClick={() => save(true)}>
                    <Share2 size={16} />
                    Share
                  </button>
                </div>
                <small role="status">
                  {message || "1080 × 1920 PNG  /  Stories & Reels"}
                </small>
              </>
            ) : (
              <>
                <span className="ps-orbit" aria-hidden="true">
                  11:11
                </span>
                <p>A number, a stone and a moment for you.</p>
              </>
            )}
          </div>
        </section>
        <section className="ps-wrap ps-guide">
          <h2>What the numbers mean</h2>
          {numbers.map(([num, word, slug, line]) => (
            <article key={num}>
              <h3>
                {num} · {word}
              </h3>
              <p>{line}</p>
              <Link to="/products/$slug" params={{ slug }}>
                {pieces.find((p) => p.slug === slug)?.stone} bracelet →
              </Link>
            </article>
          ))}
        </section>
      </div>
    </SiteLayout>
  );
}

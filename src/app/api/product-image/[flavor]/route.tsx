import { ImageResponse } from "next/og";
import { GummyBearArt } from "@/components/ui/icons";
import { FLAVORS, isFlavorOption, flavorOptionColor } from "@/lib/catalog";

// Product thumbnails shown on the Stripe Checkout page.
export function generateStaticParams() {
  return [...FLAVORS.map((f) => ({ flavor: f.id })), { flavor: "variety" }];
}

export async function GET(_req: Request, { params }: RouteContext<"/api/product-image/[flavor]">) {
  const { flavor } = await params;
  if (!isFlavorOption(flavor)) {
    return new Response("Not found", { status: 404 });
  }
  const bears = flavor === "variety" ? FLAVORS.map((f) => f.color) : [flavorOptionColor(flavor)];
  const bg = flavor === "variety" ? "#ffe2e9" : FLAVORS.find((f) => f.id === flavor)!.bg;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: bg,
        }}
      >
        {bears.map((color, i) => (
          <GummyBearArt
            key={i}
            gradientId={`p${i}`}
            color={color}
            width={bears.length > 1 ? 150 : 300}
            height={bears.length > 1 ? 186 : 372}
            style={{ margin: bears.length > 1 ? "0 -12px" : 0, transform: `rotate(${(i % 2 ? 1 : -1) * 8}deg)` }}
          />
        ))}
      </div>
    ),
    { width: 600, height: 600 },
  );
}

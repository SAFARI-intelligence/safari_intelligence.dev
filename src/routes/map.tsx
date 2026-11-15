import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Shell } from "@/components/safari/Shell";
import { SafariMap, type MapMarker } from "@/components/safari/SafariMap";
import { supabase } from "@/integrations/supabase/client";
import { BedDouble, Info, Loader2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Kenya Map · SAFARI" },
      { name: "description", content: "Explore published stays across Kenya. Wildlife locations are withheld while safety protections are verified." },
      { property: "og:title", content: "Kenya Map · SAFARI" },
      { property: "og:description", content: "Explore published stays across Kenya. Wildlife locations are withheld while safety protections are verified." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MapPage,
});

type Hotel = {
  id: string;
  name: string;
  latitude: number | null;
  longitude: number | null;
  park: string | null;
  price_min: number;
};

function MapPage() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "stays">("all");

  useEffect(() => {
    let cancelled = false;
    void supabase
      .from("hotels")
      .select("id,name,latitude,longitude,park,price_min")
      .eq("is_published", true)
      .then(({ data }) => {
        if (!cancelled) {
          setHotels((data as Hotel[]) || []);
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, []);

  const markers: MapMarker[] = useMemo(() => {
    if (filter !== "all" && filter !== "stays") return [];
    return hotels.flatMap((hotel) => {
      if (hotel.latitude == null || hotel.longitude == null) return [];
      return [{
        id: `hotel-${hotel.id}`,
        lat: Number(hotel.latitude),
        lng: Number(hotel.longitude),
        type: "hotel" as const,
        popupHtml: `<div style="min-width:160px"><strong>${hotel.name}</strong><br/><span style="font-size:11px;color:#666">${hotel.park || "Kenya"}</span><br/><a href="/hotels/${hotel.id}" style="color:#1A5C3A;font-size:12px">View stay →</a></div>`,
      }];
    });
  }, [hotels, filter]);

  const mappedStayCount = hotels.filter((hotel) => hotel.latitude != null && hotel.longitude != null).length;

  return (
    <Shell>
      <div className="mx-auto max-w-7xl space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-maasai">Ramani · Kenya</p>
            <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Places to stay</h1>
            <p className="mt-2 text-sm text-muted-foreground">Published accommodation listings with mapped locations.</p>
          </div>
          <div className="flex gap-2" aria-label="Map filters">
            <Button type="button" variant={filter === "all" ? "secondary" : "outline"} onClick={() => setFilter("all")}><MapPin aria-hidden="true" />All mapped stays</Button>
            <Button type="button" variant={filter === "stays" ? "secondary" : "outline"} onClick={() => setFilter("stays")}><BedDouble aria-hidden="true" />Stays</Button>
          </div>
        </header>

        <aside className="flex items-start gap-3 border-y border-border py-4" aria-label="Wildlife location safety notice">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-maasai" aria-hidden="true" />
          <div className="text-sm leading-relaxed">
            <p className="font-semibold">Wildlife locations are currently withheld.</p>
            <p className="mt-1 text-muted-foreground">The two-hour delay is not verified in the data-access layer. Wildlife coordinates and movement paths will remain unavailable here until their safety protections are confirmed.</p>
            <Button asChild variant="link" className="mt-2 h-auto justify-start px-0"><Link to="/wis">Explore sample WIS stories instead</Link></Button>
          </div>
        </aside>

        {loading ? (
          <div className="grid h-[60vh] place-items-center" role="status" aria-label="Loading published stays"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : markers.length > 0 ? (
          <SafariMap markers={markers} className="h-[65vh] min-h-96 w-full overflow-hidden rounded-lg border border-border shadow-lg" />
        ) : (
          <div className="grid min-h-96 place-items-center border border-dashed border-border px-6 text-center">
            <div><BedDouble className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" /><h2 className="mt-3 font-display text-2xl">No mapped stays yet</h2><p className="mt-2 max-w-md text-sm text-muted-foreground">Published listings without map coordinates remain available in the stays directory.</p><Button asChild variant="outline" className="mt-5"><Link to="/hotels">Browse stays</Link></Button></div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 text-center text-xs sm:grid-cols-3">
          <div className="border-t border-border py-4"><div className="font-display text-2xl font-bold text-forest">{mappedStayCount}</div><div className="mt-1 text-muted-foreground">Published stays mapped</div></div>
          <div className="border-t border-border py-4"><div className="font-display text-2xl font-bold text-maasai">Withheld</div><div className="mt-1 text-muted-foreground">Wildlife locations</div></div>
          <div className="col-span-2 border-t border-border py-4 sm:col-span-1"><div className="font-display text-2xl font-bold text-gold">2h</div><div className="mt-1 text-muted-foreground">Required wildlife delay</div></div>
        </div>
      </div>
    </Shell>
  );
}
"""Builds the "Where we build" map in src/_includes/areas.njk from U.S. Census data.

Inputs (download into one folder, pass its path as the first argument):
  county/cb_2023_us_county_500k.shp   https://www2.census.gov/geo/tiger/GENZ2023/shp/cb_2023_us_county_500k.zip
  aw/<STATE+COUNTY FIPS>.zip          https://www2.census.gov/geo/tiger/TIGER2023/AREAWATER/tl_2023_<fips>_areawater.zip
                                      (one per county touching the map)

Writes the <svg> to stdout. The areas include in src/_includes/areas.njk wraps it.
Highlighted areas and their labels are set in HIGHLIGHT below.
"""
import io, math, sys, zipfile, glob, os, warnings
warnings.filterwarnings("ignore", category=DeprecationWarning)
import shapefile
from shapely.geometry import shape, box, MultiPolygon, Polygon
from shapely.ops import unary_union

DATA = sys.argv[1]
LON0, LON1, LAT0, LAT1 = -90.62, -89.22, 29.74, 31.03
W = 600
K = math.cos(math.radians((LAT0 + LAT1) / 2))
SCALE = W / ((LON1 - LON0) * K)
H = round((LAT1 - LAT0) * SCALE)

# GEOID: (label, unused). Labels sit at a point inside each area; override with a second
# argument like "22071=300,480;22051=190,520" (map pixels).
HIGHLIGHT = {
    "22117": ("Washington", None),
    "22103": ("St. Tammany", None),
    "22071": ("Orleans", None),
    "22051": ("Jefferson", None),
    "28045": ("Hancock", None),
    "28109": ("Pearl River", None),
}
LABEL_AT = {}
if len(sys.argv) > 2:
    for item in sys.argv[2].split(";"):
        g, xy = item.split("=")
        LABEL_AT[g] = tuple(map(float, xy.split(",")))


def proj(lon, lat):
    return ((lon - LON0) * K * SCALE, (LAT1 - lat) * SCALE)


def project_geom(g):
    from shapely.ops import transform
    return transform(lambda x, y, z=None: proj(x, y), g)


view = box(0, 0, W, H)
pad = view.buffer(30)


def path(g, tol=0.7):
    g = g.simplify(tol, preserve_topology=True)
    polys = [g] if isinstance(g, Polygon) else list(getattr(g, "geoms", []))
    out = []
    for p in polys:
        if not isinstance(p, Polygon) or p.is_empty:
            continue
        for ring in [p.exterior] + list(p.interiors):
            pts = [(round(x), round(y)) for x, y in ring.coords]
            dedup = [pts[0]] + [q for a, q in zip(pts, pts[1:]) if q != a]
            if len(dedup) < 4:
                continue
            out.append("M" + " L".join(f"{x},{y}" for x, y in dedup[:-1]) + " Z")
    return " ".join(out)


r = shapefile.Reader(os.path.join(DATA, "county/cb_2023_us_county_500k.shp"))
land, hl = [], {}
for sr in r.iterShapeRecords():
    rec = sr.record.as_dict()
    if rec["STATEFP"] not in ("22", "28"):
        continue
    g = shape(sr.shape.__geo_interface__)
    gp = project_geom(g)
    if not gp.intersects(pad):
        continue
    gp = gp.intersection(pad)
    if rec["GEOID"] in HIGHLIGHT:
        hl[rec["GEOID"]] = gp
    else:
        land.append(gp)

water = []
for z in sorted(glob.glob(os.path.join(DATA, "aw/*.zip"))):
    zf = zipfile.ZipFile(z)
    names = zf.namelist()
    base = [n for n in names if n.endswith(".shp")][0][:-4]
    wr = shapefile.Reader(shp=io.BytesIO(zf.read(base + ".shp")), dbf=io.BytesIO(zf.read(base + ".dbf")), shx=io.BytesIO(zf.read(base + ".shx")))
    for s in wr.shapes():
        g = project_geom(shape(s.__geo_interface__))
        if g.intersects(pad) and g.area > 30:
            water.append(g.intersection(pad))
water_u = unary_union(water)

out = [f'<svg class="area-map" viewBox="0 0 {W} {H}" role="img" aria-labelledby="map-title">',
       '  <title id="map-title">Map of where we build: Orleans, Jefferson, St. Tammany and Washington parishes in Louisiana and Hancock and Pearl River counties in Mississippi, around Lake Pontchartrain</title>',
       f'  <defs><clipPath id="mapclip"><rect width="{W}" height="{H}"/></clipPath></defs>',
       '  <g clip-path="url(#mapclip)">',
       f'  <rect class="water" width="{W}" height="{H}"/>']
for g in land:
    d = path(g)
    if d:
        out.append(f'  <path class="land" d="{d}"/>')
for gid, g in hl.items():
    out.append(f'  <path class="parish" d="{path(g)}"/>')
wg = list(water_u.geoms) if hasattr(water_u, "geoms") else [water_u]
for g in wg:
    d = path(g, 0.8)
    if d:
        out.append(f'  <path class="water-body" d="{d}"/>')
out.append("  </g>")
for gid, (name, _) in HIGHLIGHT.items():
    if gid not in hl:
        continue
    if gid in LABEL_AT:
        x, y = LABEL_AT[gid]
    else:
        c = hl[gid].intersection(view).representative_point()
        x, y = c.x, c.y
    out.append(f'  <text class="parish-label" x="{round(x)}" y="{round(y)}" text-anchor="middle">{name}</text>')
out.append("</svg>")
print("\n".join(out))

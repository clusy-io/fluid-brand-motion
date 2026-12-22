// Made by numbers.py from the run's records.
window.TAKE = {
 "title": [
  "A picture in.",
  "CAD code out."
 ],
 "beats": {
  "given": 10.75,
  "desk": 14,
  "swap": 16,
  "pair": 25,
  "res": 30,
  "grow": 33,
  "wall": 51,
  "say": 55.5,
  "end": 60,
  "site": 64,
  "stop": 68.67
 },
 "tags": [
  "Qwen3.5-4B",
  "A Fluid GPU desktop"
 ],
 "minutes": 90,
 "curve": [
  {
   "min": 0,
   "ran": 29.38,
   "iou": 8.47,
   "ok": false
  },
  {
   "min": 2,
   "ran": 83.75,
   "iou": 27.3,
   "ok": false
  },
  {
   "min": 5,
   "ran": 86.88,
   "iou": 38.94,
   "ok": true
  },
  {
   "min": 12,
   "ran": 89.38,
   "iou": 48.52,
   "ok": true
  },
  {
   "min": 20,
   "ran": 94.37,
   "iou": 47.55,
   "ok": true
  },
  {
   "min": 40,
   "ran": 96.88,
   "iou": 62.93,
   "ok": true
  },
  {
   "min": 60,
   "ran": 99.38,
   "iou": 69.9,
   "ok": true
  },
  {
   "min": 90,
   "ran": 98.75,
   "iou": 81.07,
   "ok": true
  }
 ],
 "each": 2,
 "build": {
  "steps": [
   {
    "what": "Body",
    "code": [
     "part = cq.Workplane(\"XY\")",
     "  .rect(100, 58).extrude(30)",
     "  .edges(\"|Z\").fillet(11)"
    ]
   },
   {
    "what": "Cavity",
    "code": [
     "part -= cq.Workplane(\"XY\", (0, 0, 5))",
     "  .rect(90, 48).extrude(30)",
     "  .edges(\"|Z\").fillet(6)"
    ]
   },
   {
    "what": "4 screw posts",
    "code": [
     "part += cq.Workplane(\"XY\")",
     "  .rarray(84, 42, 2, 2).circle(4)",
     "  .extrude(30)"
    ]
   },
   {
    "what": "Screw holes",
    "code": [
     "part -= cq.Workplane(\"XY\", (0, 0, 10))",
     "  .rarray(84, 42, 2, 2).circle(2)",
     "  .extrude(30)"
    ]
   },
   {
    "what": "Side slot",
    "code": [
     "part -= cq.Workplane(\"XZ\", (0, 0, 15))",
     "  .slot2D(48, 11).extrude(100)"
    ]
   }
  ],
  "first": 2,
  "step": 2,
  "x": 0.555,
  "dist": 405
 },
 "side": {
  "before": "28% shape match",
  "after": "96% shape match"
 },
 "right": 36,
 "asked": 160,
 "num": [
  "8% to 81%",
  "shape match, on 160 parts it never saw"
 ],
 "walltag": [
  "Built by its own code",
  "90 minutes on one GPU"
 ],
 "end": "fine-tuning",
 "price": "",
 "shots": {
  "build": 454,
  "side_before": 241,
  "side_after": 241,
  "grow": 498,
  "wall": 222,
  "desk": 300
 }
};

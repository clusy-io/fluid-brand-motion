import Foundation
import Vision
import AppKit

// For each JPEG in a folder: where his face is. Prints, in pixels with the origin at the top left:
// the face box, the centre of each eye, the mouth centre and the roll of the head in degrees.
// Used once per take to work out the framing numbers in edl.json ("framing").
//   swiftc -O -o edit/tools/face edit/tools/face.swift && edit/tools/face <folder of jpgs>
let dir = CommandLine.arguments[1]
let files = (try! FileManager.default.contentsOfDirectory(atPath: dir)).filter { $0.hasSuffix(".jpg") }.sorted()
print("file,x,y,w,h,lex,ley,rex,rey,mx,my,roll")
for f in files {
    guard let img = NSImage(contentsOfFile: dir + "/" + f), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { continue }
    let W = CGFloat(cg.width), H = CGFloat(cg.height)
    let req = VNDetectFaceLandmarksRequest()
    try? VNImageRequestHandler(cgImage: cg, options: [:]).perform([req])
    guard let face = (req.results ?? []).max(by: { $0.boundingBox.width < $1.boundingBox.width }), let lm = face.landmarks,
          let le = lm.leftEye, let re = lm.rightEye, let lips = lm.outerLips else { continue }
    let b = face.boundingBox
    func centre(_ r: VNFaceLandmarkRegion2D) -> (CGFloat, CGFloat) {
        let p = r.pointsInImage(imageSize: CGSize(width: W, height: H))
        return (p.map { $0.x }.reduce(0, +) / CGFloat(p.count), H - p.map { $0.y }.reduce(0, +) / CGFloat(p.count))
    }
    let (lx, ly) = centre(le), (rx, ry) = centre(re), (mx, my) = centre(lips)
    let roll = (face.roll?.doubleValue ?? .nan) * 180 / .pi
    print(String(format: "%@,%.1f,%.1f,%.1f,%.1f,%.1f,%.1f,%.1f,%.1f,%.1f,%.1f,%.2f", f, b.minX * W, (1 - b.maxY) * H, b.width * W, b.height * H, lx, ly, rx, ry, mx, my, roll))
}

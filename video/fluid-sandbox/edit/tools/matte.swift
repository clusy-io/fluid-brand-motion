// Cuts the person out of each frame: writes one greyscale matte PNG per input JPEG (white = person).
// Uses Apple's Vision person segmentation at its most accurate setting, fed frames in order through one
// sequence handler so the matte stays steady from frame to frame.
//
//   swiftc -O -o matte matte.swift && ./matte <frames dir> <mattes dir>

import Foundation
import Vision
import AppKit
import ImageIO
import UniformTypeIdentifiers

let inDir = CommandLine.arguments[1], outDir = CommandLine.arguments[2]
try? FileManager.default.createDirectory(atPath: outDir, withIntermediateDirectories: true)
let files = (try! FileManager.default.contentsOfDirectory(atPath: inDir)).filter { $0.hasSuffix(".jpg") }.sorted()
let request = VNGeneratePersonSegmentationRequest()
request.qualityLevel = .accurate
request.outputPixelFormat = kCVPixelFormatType_OneComponent8
let handler = VNSequenceRequestHandler()
var done = 0
for f in files {
    guard let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: inDir + "/" + f) as CFURL, nil),
          let cg = CGImageSourceCreateImageAtIndex(src, 0, nil) else { continue }
    try? handler.perform([request], on: cg)
    guard let buf = request.results?.first?.pixelBuffer else { continue }
    CVPixelBufferLockBaseAddress(buf, .readOnly)
    let w = CVPixelBufferGetWidth(buf), h = CVPixelBufferGetHeight(buf), row = CVPixelBufferGetBytesPerRow(buf)
    let data = Data(bytes: CVPixelBufferGetBaseAddress(buf)!, count: row * h)
    CVPixelBufferUnlockBaseAddress(buf, .readOnly)
    let provider = CGDataProvider(data: data as CFData)!
    let img = CGImage(width: w, height: h, bitsPerComponent: 8, bitsPerPixel: 8, bytesPerRow: row, space: CGColorSpaceCreateDeviceGray(),
                      bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.none.rawValue), provider: provider, decode: nil, shouldInterpolate: false, intent: .defaultIntent)!
    let out = URL(fileURLWithPath: outDir + "/" + f.replacingOccurrences(of: ".jpg", with: ".png"))
    let dest = CGImageDestinationCreateWithURL(out as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(dest, img, nil)
    CGImageDestinationFinalize(dest)
    done += 1
}
print("mattes: \(done) of \(files.count)")

// Subject cutout using macOS Vision foreground instance mask.
// Usage: swift cutout.swift <input image> <output png>
import Foundation
import Vision
import CoreImage
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
guard args.count >= 3 else {
    fputs("usage: cutout.swift <in> <out.png>\n", stderr)
    exit(64)
}
let inURL = URL(fileURLWithPath: args[1])
let outURL = URL(fileURLWithPath: args[2])

guard let ciInput = CIImage(contentsOf: inURL) else {
    fputs("error: cannot load \(inURL.path)\n", stderr)
    exit(1)
}

let handler = VNImageRequestHandler(ciImage: ciInput, options: [:])
let request = VNGenerateForegroundInstanceMaskRequest()
do {
    try handler.perform([request])
} catch {
    fputs("error: vision failed: \(error)\n", stderr)
    exit(1)
}
guard let result = request.results?.first else {
    fputs("error: no foreground instance found\n", stderr)
    exit(1)
}
let maskBuffer = try result.generateScaledMaskForImage(forInstances: result.allInstances, from: handler)
let maskImage = CIImage(cvPixelBuffer: maskBuffer)
let extent = ciInput.extent
let clear = CIImage(color: .clear).cropped(to: extent)
let blendFilter = CIFilter(name: "CIBlendWithMask", parameters: [
    kCIInputImageKey: ciInput,
    kCIInputBackgroundImageKey: clear,
    kCIInputMaskImageKey: maskImage,
])!
guard let blended = blendFilter.outputImage?.cropped(to: extent) else {
    fputs("error: blend failed\n", stderr)
    exit(1)
}
let ctx = CIContext(options: [.workingColorSpace: CGColorSpace(name: CGColorSpace.sRGB)!])
let colorSpace = CGColorSpace(name: CGColorSpace.sRGB)!
do {
    try ctx.writePNGRepresentation(of: blended, to: outURL, format: .RGBA8, colorSpace: colorSpace)
} catch {
    fputs("error: write failed: \(error)\n", stderr)
    exit(1)
}
print("wrote \(outURL.path)")

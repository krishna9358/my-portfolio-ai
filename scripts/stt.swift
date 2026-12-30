import Speech
import AVFoundation
import Foundation
@available(macOS 26.0, *)
func go(_ path: String) async throws {
  let tr = SpeechTranscriber(locale: Locale(identifier: "en_US"), transcriptionOptions: [], reportingOptions: [], attributeOptions: [.audioTimeRange])
  let an = SpeechAnalyzer(modules: [tr])
  let file = try AVAudioFile(forReading: URL(fileURLWithPath: path))
  let t = Task { () -> [[String: Any]] in
    var out: [[String: Any]] = []
    for try await r in tr.results { for run in r.text.runs { if let tm = run.audioTimeRange {
      let s = String(r.text[run.range].characters)
      out.append(["text": s, "start": tm.start.seconds, "end": tm.end.seconds]) } } }
    return out }
  if let last = try await an.analyzeSequence(from: file) { try await an.finalizeAndFinish(through: last) } else { await an.cancelAndFinishNow() }
  let out = try await t.value
  let d = try JSONSerialization.data(withJSONObject: out)
  try d.write(to: URL(fileURLWithPath: CommandLine.arguments[2]))
}
@main struct M { static func main() async { do { if #available(macOS 26.0, *) { try await go(CommandLine.arguments[1]) } } catch { print("ERR", error); exit(1) } } }

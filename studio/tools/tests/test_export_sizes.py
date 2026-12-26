import pathlib, shutil, subprocess, sys
import pytest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import export_sizes as ex

pytestmark = pytest.mark.skipif(not shutil.which("ffmpeg"), reason="ffmpeg not installed")


def clip(path, size="1080x1920", sound=True):
    cmd = ["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"testsrc2=s={size}:r=24:d=1"]
    if sound:
        cmd += ["-f", "lavfi", "-i", "sine=d=1", "-c:a", "aac"]
    subprocess.run(cmd + ["-pix_fmt", "yuv420p", str(path)], check=True)
    return str(path)


def test_makes_requested_sizes(tmp_path):
    m = clip(tmp_path / "m.mp4")
    assert ex.main([m, str(tmp_path / "o"), "--only", "whatsapp-status,youtube-wide,feed-4x5"]) == 0
    assert ex.probe(tmp_path / "o" / "m_youtube-wide.mp4")[:2] == (1920, 1080)
    assert ex.probe(tmp_path / "o" / "m_feed-4x5.mp4")[:2] == (1080, 1350)
    assert (tmp_path / "o" / "m_poster.jpg").exists()


def test_refuses_wrong_shape_or_silent(tmp_path):
    assert ex.main([clip(tmp_path / "w.mp4", "1920x1080"), str(tmp_path / "o")]) == 2
    assert ex.main([clip(tmp_path / "s.mp4", sound=False), str(tmp_path / "o")]) == 2


def test_stream_has_three_qualities(tmp_path):
    assert ex.main([clip(tmp_path / "m.mp4"), str(tmp_path / "o"), "--only", "website-480", "--hls"]) == 0
    assert (tmp_path / "o/hls/master.m3u8").read_text().count("STREAM-INF") == 3

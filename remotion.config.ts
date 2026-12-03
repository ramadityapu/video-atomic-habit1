import {Config} from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setCodec("h264");
Config.setCrf(18);
Config.setPixelFormat("yuv420p");
Config.setOverwriteOutput(true);
Config.setDelayRenderTimeoutInMilliseconds(180000);
// No GPU on GitHub runners: software WebGL (SwiftShader through ANGLE).
Config.setChromiumOpenGlRenderer("swangle");
Config.setConcurrency(4);

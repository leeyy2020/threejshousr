# 采光井下

打开 [分段播放器](index.html) 可切换两个版本，也能直接双击 MP4。成片是 1080 × 1920 竖屏，24 fps，120 秒。23 段移动镜头按空间剪辑，切点处直接换机位。

- [带配乐和标注](采光井下.mp4) 配有原创合成钢琴与铺底和声，音轨为 AAC 立体声。
- [纯画面](采光井下-纯画面.mp4) 不含字幕、音乐和首尾淡入淡出。
- [Blender 相机工程](采光井下%20·%20全屋漫游.blend) 保存了原始模型、材质和 23 台绑定时间轴标记的动画相机。在相机视图中拖动时间轴或按空格预览。可在大纲的「00 · 漫游摄影机」集合里调整运动关键帧。原始 16 个静帧机位另行保留。

视频使用 Blender 导出的三维模型和 Cycles 烘焙光照，逐帧执行 Metal 加速的 WebGL 渲染。制作时增加了屏幕空间环境遮蔽、局部补光、三次时间采样和调色。Blender 工程保留 Cycles 材质和灯光，可重新渲染图像序列。两种方式的玻璃、反射、织物、阴影和局部曝光会有差异。路线以现有模型为准，客卫、次卧等原片未拍全的区域沿用推定布局。

## 复现

从项目根目录运行。建模及网页烘焙步骤见上一级说明。需要本项目的 esbuild、Three.js，另需 Playwright 及其 Chromium、Python 和 NumPy、支持 libass 与 libx264 的 FFmpeg。配乐与房间标注都在本地生成。重新执行会覆盖本目录的同名成片和相机工程，请先另存手工改动。

```sh
mkdir -p blender/.work
node blender/tour/route.mjs
/Applications/Blender.app/Contents/MacOS/Blender -b blender/A宅.blend --python-exit-code 1 -P blender/tour/animate.py
node blender/tour/frames.mjs check
node blender/tour/frames.mjs full
python3 blender/tour/score.py
node blender/tour/titles.mjs
sh blender/tour/encode.sh
```

`route.mjs` 的每个坐标组依次表示摄影机水平坐标、纵深、标高和目标点的三个同类坐标，单位为米。输出的 `route.json` 同时驱动 Blender 和成片渲染。只在 Blender 中修改关键帧不会自动写回 WebGL 路线。

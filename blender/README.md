# A宅 · 采光井下


## Cycles 逐帧渲染

[查看离线渲染说明](cycles/说明.md) · [任务进度](cycles/进度.txt) · [镜头片段](cycles/片段/)

## 全屋漫游视频

[播放 2 分钟竖屏视频](tour/index.html) · [相机工程与制作说明](tour/README.md)

## 浏览器里直接走动

双击 [walk/index.html](walk/index.html) 即可离线打开。请保留相邻的脚本、样式和 `previews` 目录。浏览器需支持 WebGL 2 和 DecompressionStream。

- 用 WASD、方向键或摇杆行走。鼠标拖动转头，也可以用 Q、E 转向。点击地面会朝目标移动，到墙边或家具旁停下。
- 用下拉菜单切换机位。Home 回到选定的起点，H 隐藏或显示界面，右下角平面图显示当前位置。
- 右上角切换自由漫游与 16 张 Cycles 渲染图。点击静态渲染图可隐藏控件，再次点击即可恢复。静帧与漫游共享机位编号。切换到静帧后看到的是附近的预设视图。
- 实时画面使用从场景导出的网格和 Cycles 烘焙的漫反射光照。细小物件、布料、玻璃与反射经过简化，视角和静帧存在差异。部分原机位位于家具或挑空上方，漫游起点移到了临近可行走位置。

## Blender 工程

用 Blender 5.3.1 打开 [A宅.blend](A宅.blend)。文件包含几何、程序化材质、灯光和相机，无需加载外部资源。通过 [index.html](index.html) 可以将预览和项目内的小红书关键帧并排查看。对照页依赖原项目的 `villa-concept` 目录。

## 看房和编辑

- 场景默认用实体视图打开。鼠标放在底部时间轴上，按左右方向键或直接输入帧号切换相机。点击「渲染 → 渲染图像」或按 F12 查看 Cycles 最终光影。
- 按鼠标中键拖动可退出相机视图。右侧大纲按地下、书房夹层、一层、二层、后院、街景和屋顶分组。查看某层时可暂时隐藏上方楼层和屋顶，渲染前需恢复以保留遮光。
- 玻璃在实体视图用线框显示，渲染时可见反射。若要选取后看见轮廓、灯光和相机辅助线，请用 Shift + Option + Z 切换叠加层。
- 16 帧为独立的静帧机位。建筑按米建模，场景地面相对标高为一层 0、二层 3.12、书房夹层 −2.84、地下层 −5.62 米，地下楼板下净高约 5.4 米。

| 帧 | 画面 | 原片时间 |
|---|---|---|
| 01 | 地下挑空客厅 | 00:34 |
| 02 | 一体餐岛 | 00:08 |
| 03 | 院门与楼梯 | 00:12 |
| 04 | 后院休息区 | 00:21 |
| 05 | 户外洗手台 | 00:24 |
| 06 | 仰望采光井 | 00:38 |
| 07 | 俯看客厅 | 00:40 |
| 08 | 衣帽间 | 01:29 |
| 09 | 主浴室 | 01:33 |
| 10 | 开放淋浴区 | 01:37 |
| 11 | 主卧 | 01:58 |
| 12 | 餐厨望向后院 | 02:09 |
| 13 | 玄关 | 00:01 |
| 14 | 健身区 | 00:04 |
| 15 | 沿餐桌向内 | 02:17 |
| 16 | 书房内视 | 依据 00:38 补充 |

依据 @ni尤珍 的《270平叠墅｜今天用roomtour看我家》原片截图与 Three.js 方案 A 复原。室内墙线、镜头焦段和家具尺寸是估计值。原片未完整展示的次卧、客卫、储物与家政空间以及街景采用推定方案，家具、电器、花木及艺术品有简化。此文件用于空间可视化，不作为测量或施工依据。

## 从源码重新生成

仅查看或编辑场景无需运行脚本。重新生成会覆盖 `blender/A宅.blend`，请先另存手工改动。使用项目已有的 Three.js 和 esbuild 依赖，在项目根目录运行以下命令。

```sh
node blender/scripts/extract.mjs
B=/Applications/Blender.app/Contents/MacOS/Blender
"$B" -b --factory-startup --python-exit-code 1 -P blender/scripts/build.py
```

提取步骤仅在内存中跳过 WebGL 合批并保留原始物件。中间文件位于 `blender/.work/`。建模入口为 `scripts/build.py`，室内增补见 `scripts/detail.py`，灯光和机位分别在 `scripts/lighting.py`、`scripts/cameras.py` 中。

单独渲染机位可使用以下示例。WIDTH 是预览宽度，SPP 为采样数，DEST 是相对于场景文件的目录。

```sh
SHOTS=1,2,4 WIDTH=800 SPP=24 DEST=renders "$B" -b blender/A宅.blend --python-exit-code 1 -P blender/scripts/render.py
```

## 更新浏览器模型

以下命令在项目根目录运行，读取已保存的场景。需要 macOS、Blender 5.3、Clang 和项目的 Node.js 依赖。网页模型与光照保存在 `walk/data.js`，运行代码保存在 `walk/app.js`。碰撞面来自 Three.js，并在 `scripts/bundle.mjs` 中对部分已移动的家具做了校正。大幅修改建筑或家具后需同步更新碰撞面。

```sh
B=/Applications/Blender.app/Contents/MacOS/Blender
SIZE=2560 SPP=28 "$B" -b blender/A宅.blend --python-exit-code 1 -P blender/scripts/web.py
sh blender/scripts/filter.sh
node blender/scripts/bundle.mjs
```

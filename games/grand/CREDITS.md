# 쓴 자료와 라이선스 (차 · 사람)

## 차
- **세단 · 택시 · 경찰차 · 스포츠카 · GT 쿠페 · 머슬카 · 밴 · 픽업 · 버스 3종 · 휠(알로이 · 강철)** — 이 게임을 위해 코드로 직접 만든 곡면 모형. 실제 회사의 차나 로고를 본뜨지 않았다. (tools/cars_src.txt)
- **슈퍼카 · 하이퍼카 차체, 스포츠 휠** — "Car Concept"
  - 만든이: Eric Chadwick, Darmstadt Graphics Group GmbH (2024). 바탕: Unity Fan "FREE Concept Car 004" (퍼블릭 도메인, CC0)
  - 라이선스: Creative Commons Attribution 4.0 International (CC BY 4.0) https://creativecommons.org/licenses/by/4.0/
  - 출처: https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept
  - 고친 점: 크로노스 로고 · 번호판 · 엔진 등을 빼고, 삼각형 수를 줄이고, 치수를 게임 차에 맞추고, 날개 · 번호판 · 운전자를 더했다. 그늘(AO)을 다시 구웠다.

## 사람
- **주인공 · 행인 · 경찰의 몸 · 얼굴 · 옷 · 동작** — Microsoft Rocketbox Avatar Library
  - Copyright (c) 2020 Microsoft. 라이선스: MIT License (전문은 `models/people/LICENSE.txt` 와 아래)
  - 출처: https://github.com/microsoft/Microsoft-Rocketbox
  - 고친 점: 뼈 82개를 22개로 줄이고 삼각형 수를 세 단계로 줄였다. 텍스처를 한 장에 모으고, 머리색 · 피부 톤 · 옷 색을 고쳤다. 경찰 조끼의 영어 글자를 지우고 "경찰"로 바꿨다(실제 기관의 표장은 쓰지 않은 가상의 복장). 경찰 모자는 직접 만들었다.
  - 논문: Gonzalez-Franco M. 외, "The Rocketbox Library and the Utility of Freely Available Rigged Avatars", Frontiers in Virtual Reality (2020)

```
MIT License

Copyright (c) 2020 Microsoft

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 소리 (녹음) — `real/snd.txt`

모두 **CC0 1.0 (퍼블릭 도메인 헌정)**. 표시 의무는 없지만 고마움을 담아 적는다. 만드는 법은 `tools/build_snd.py`.

- npm `game-sound-effects` 0.2.5 안의 소리: Kenney (kenney.nl), OpenGameArt 작가들, Freesound 작가들(FSD50K 의 CC0 분) — 충돌 · 발소리 · 시동 · 경적 · 사이렌 · 비 · 천둥 · 사람들 · 동물 · 총 · 먹기 · 그릇
- npm `media-cut-workbench-sounds-sfx` 0.1.0 — 타이어 · 문 · 유리 · 휴대폰
- npm `@fastmotion/sfx` 0.7.0 (Wyzowl SFX Kit) — 짧은 효과음

엔진 소리는 시동 녹음에서 폭발음 하나하나를 잘라 다시 이어 붙인 것이고, 경적은 녹음의 배음을 그대로 다시 합친 것이다.

## 나무 — `models/trees.txt` · `photo/trees.webp` · `photo/trees_lo.webp`
- **나무 뼈대 만드는 법 · 사진 잎** — "ez-tree" 1.1.0 (npm `@dgreenheck/ez-tree`)
  - Copyright (c) 2024 Daniel Greenheck. 라이선스: MIT License (전문은 아래)
  - 출처: https://github.com/dgreenheck/ez-tree
  - 고친 점: 가지가 자라는 셈을 바탕으로 서울 가로수(은행 · 느티 · 벚 · 양버즘 · 소나무 · 이팝/단풍 · 떨기나무) 모양에 맞게 다시 짰다. 사진 잎을 한 장씩 오려 가지에 달아 카드로 굽고, 없는 잎은 직접 그렸다. 만드는 법은 `tools/build_trees.cjs`.
- **나무 껍질 사진** (ez-tree 에 든 그림. 원본 자리는 그 패키지의 `src/lib/assets/bark/README.md`)
  - Poly Haven "Bark Brown 02" https://polyhaven.com/a/bark_brown_02 · "Bark Willow 02" https://polyhaven.com/a/bark_willow_02 — CC0
  - TextureCan 자작나무 https://www.texturecan.com/details/221/ · 소나무 https://www.texturecan.com/details/588/
  - 고친 점: 색 · 밝기를 고치고 잘라 가로로 이어지게 했다.

```
MIT License

Copyright (c) 2024 Daniel Greenheck

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 글꼴
- 첫 화면 제목: "Black Han Sans" (Zess Type) — SIL Open Font License 1.1, https://fonts.google.com/specimen/Black+Han+Sans . 첫 화면에 쓰는 글자만 뽑아 넣었다.

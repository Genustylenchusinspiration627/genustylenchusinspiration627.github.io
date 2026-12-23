# How was your 2026?

올해 나온 홀로라이브 MV를 달마다 한 장씩 고르고, 올해의 단 한 곡을 더해 카드로 남기는 비공식, 비영리 팬 사이트입니다. 서버 없이 GitHub Pages에서 돌아가고, 파일만 고쳐서 누구나 자기 버전을 배포할 수 있습니다.

## 화면

1. 소리 안내와 언어 선택 (한국어, 日本語, English, Bahasa Indonesia)
2. 첫 카드(Ridin' on Dreams)를 들으면서 음량 맞추기. 여기서 조작법도 익힙니다: 옆으로 밀면 다른 곡, 아래로 밀면 고르기
3. 1월부터 12월까지 한 장씩 고르기 (건너뛰기 가능)
4. 올해의 단 한 곡: 기수 → 멤버 → 곡
5. 하이라이트 뒤에 카드가 흩뿌려지고, 이어서 감상하거나 공유

## 고칠 때 보는 파일

| 파일 | 내용 |
| --- | --- |
| `data/songs.json` | 곡 목록 |
| `data/members.json` | 기수(데뷔순)와 멤버 이름 |
| `data/text.json` | 화면 문구 네 언어 |
| `data/config.json` | 연도, 기준일, 첫 카드(`first`), 처음 음량(`volume`, 0~100), 미리 듣기(`autoPreview`를 `false`로 하면 카드를 눌러야 재생), 길이, 슬리브 소리 크기와 길이 |
| `data/sources.json` | 곡을 가져올 재생목록, 뺄 영상, 유닛 이름 |
| `css/style.css` 맨 위 | 색과 글꼴 |

### 곡 한 줄

```json
{"id": "cm0R2rqDJJ4", "date": "2026-03-05", "title": "ファッションビート", "by": ["miko"], "peak": "1:05"}
```

- `id`: YouTube 주소의 11자리 영상 ID
- `date`: MV 공개일. 일을 모르면 `2026-03`처럼 달까지만 적어도 됩니다
- `by`: 부른 멤버(`members.json`의 이름표). 기수 전원이면 대신 `"group": "advent"`, 여러 기수의 단체곡이면 `"group": "all"`
- `credit`: 화면에 다른 이름으로 적고 싶을 때 (선택)
- `peak`: YouTube에서 가장 많이 다시 본 지점. `"1:05"`나 `65`로 적으면 5초 앞(`config.json`의 `leadSeconds`)부터 재생합니다 (선택)
- `start`, `end`: 미리 듣기 구간을 직접 정할 때 (선택). `peak`보다 먼저 적용됩니다

공식 채널의 오리지널 MV만 넣습니다. 커버와 홀로스타즈는 넣지 않습니다.

### 음량

화면의 음량 막대는 YouTube 플레이어에만 듣습니다. iPhone은 웹에서 음량을 바꿀 수 없고 스포티파이 플레이어(`?try`)에는 음량 기능이 없어서, 그때는 막대 대신 휴대폰 음량을 맞춰 달라는 안내가 나옵니다.

## 곡을 한꺼번에 가져오기

1. Google Cloud에서 YouTube Data API v3를 켜고 API 키를 만듭니다.
2. 저장소 Settings → Secrets and variables → Actions에 `YOUTUBE_API_KEY`라는 이름으로 넣습니다. 키를 파일이나 이슈에 적지 마세요.
3. Actions → site → Run workflow를 누릅니다.

공개일을 바로잡고, 빠진 곡을 더하고, 볼 수 없게 된 영상을 뺍니다. 직접 고친 제목과 멤버는 그대로 둡니다. 누가 불렀는지 알 수 없는 영상은 `data/review.json`에 모입니다. 키를 넣어 두면 매달 1일과 15일에도 실행됩니다.

## 배포

Settings → Pages에서 Source를 **GitHub Actions**로 바꾸면, `main`에 올릴 때마다 배포됩니다.

내 컴퓨터에서 볼 때:

```sh
node tools/build.mjs _site
python3 -m http.server -d _site
```

## 지킬 것

- 음원, 영상, 썸네일 파일을 저장소에 올리지 않습니다. 재생은 YouTube 플레이어로만 합니다.
- 재생 중인 플레이어를 가리거나 200px보다 작게 줄이지 않고, 썸네일을 자르거나 그 위에 그리지 않습니다.
- 공식 로고와 이미지를 쓰지 않고, 비공식 안내를 지우지 않습니다.
- [hololive production 2차 창작 가이드라인](https://hololivepro.com/terms/)을 따릅니다.

국기 그림은 [flag-icons](https://github.com/lipis/flag-icons)(MIT)입니다. 곡, 영상, 캐릭터의 권리는 각 권리자에게 있습니다.

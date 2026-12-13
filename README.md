# 요괴 문파 홈페이지

도깨비의 세계 · 소운1 서버 **요괴** 문파 홈페이지입니다.
문파원 명부와 전투력 기록, 레이드 버스, 공지사항, 주간 포인트, 놀이터(도깨비불 룰렛), 관리 화면을 제공합니다.

| 구성 | 기술 | 무료로 올리는 곳 |
|---|---|---|
| 화면 | React 19 · TypeScript · Vite (`frontend/`) | **Vercel** |
| 서버 | Spring Boot 3.4 · Java 21 · Claude API 캡처 판독 (`backend/`) | **Render** (Docker, 싱가포르) |
| DB · 이미지 | PostgreSQL · Flyway | **Neon** (싱가포르) |
| 깨우기 | 5분마다 서버 확인 | **UptimeRobot** |
| 로그인 | 디스코드 OAuth (이름 · 프로필 사진 · ID만 받음) | |

```
브라우저 ──▶ Vercel (화면)  ──/api · /oauth2 · /login/oauth2──▶ Render (서버) ──▶ Neon (DB + 이미지)
                                                                  ▲
                                                   UptimeRobot 이 5분마다 깨움
```
- 화면과 서버가 **같은 주소(Vercel)** 로 보이도록 Vercel이 `/api` 요청을 Render로 넘깁니다. 그래서 로그인 쿠키 문제가 없습니다.
- 서버가 잠들어 있어도 화면은 바로 뜨고, **"서버를 깨우는 중이에요"** 안내와 함께 지난번 본 내용(홈 · 명부 · 공지사항 · 버스)을 먼저 보여 줍니다.
- 이미지(캐릭터 · 탑승 인증 · 캡처)는 줄여서 **DB에 저장**합니다. Render 무료 서버는 디스크가 재시작 때 지워지기 때문입니다.
- 로그인 세션도 DB에 저장해서 서버가 재시작돼도 로그인이 유지됩니다.

---

## 1. 처음 배포하기 (약 30분)

모두 GitHub 계정으로 가입할 수 있고 카드 등록이 필요 없습니다. 아래 순서대로 하세요.

### 1-1. Neon (DB)
1. https://neon.com 가입 → **New project**
   - Region: **AWS Asia Pacific (Singapore)**
   - 이름: `yokai` (아무거나)
2. 프로젝트 화면 → **Connect** 를 눌러 연결 정보를 봅니다.
   - **Connection pooling 은 끈 상태(direct)** 의 값을 씁니다.
   - 예: `postgresql://neondb_owner:비밀번호@ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`
3. 이 문자열을 나눠서 메모해 둡니다 (Render에 넣음).
   | Render 환경변수 | 값 |
   |---|---|
   | `DB_URL` | `jdbc:postgresql://ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require` |
   | `DB_USER` | `neondb_owner` |
   | `DB_PASSWORD` | 비밀번호 |
   `channel_binding=require` 가 붙어 있으면 `DB_URL` 에서는 빼세요.
4. (권장) Settings → Compute 에서 크기를 **0.25 CU** 로 고정하면 무료 컴퓨트 시간(월 100 CU-hours)을 오래 씁니다.

### 1-2. Vercel (화면)
1. https://vercel.com 가입 → **Add New → Project** → 이 저장소 Import
2. **Root Directory: `frontend`** 로 바꾸고 Deploy (설정은 `frontend/vercel.json` 에 들어 있음)
3. 배포가 끝나면 주소를 확인합니다. 예: `https://yokai-clan.vercel.app` → 이하 **화면 주소**

### 1-3. 디스코드 앱
1. https://discord.com/developers/applications → **New Application**
2. OAuth2 → **Redirects** 에 `화면 주소/login/oauth2/code/discord` 추가
   (예: `https://yokai-clan.vercel.app/login/oauth2/code/discord`)
3. **Client ID / Client Secret** 복사 (Secret은 Render에만 넣고 어디에도 올리지 않기)

### 1-4. Render (서버)
1. https://render.com 가입 → **New → Blueprint** → 이 저장소 선택 (`render.yaml` 을 읽어 서버를 만듭니다)
2. 입력 칸을 채웁니다.
   | 이름 | 값 |
   |---|---|
   | `DB_URL` · `DB_USER` · `DB_PASSWORD` | 1-1에서 메모한 값 |
   | `DISCORD_CLIENT_ID` · `DISCORD_CLIENT_SECRET` | 1-3 값 |
   | `ANTHROPIC_API_KEY` | Claude API 키 (console.anthropic.com → API Keys). 전투력 캡처 판독에 씁니다 |
   | `OCR_MODEL` (선택) | 판독 모델. 기본 `claude-haiku-5-5`. 이름이 자주 틀리면 `claude-sonnet-5-5` 로 바꿔 보세요 |
   | `FRONTEND_URL` | 화면 주소 (예: `https://yokai-clan.vercel.app`) |
   | `DISCORD_REDIRECT_URI` | `화면 주소/login/oauth2/code/discord` |
   | `BOOTSTRAP_ADMIN_DISCORD_IDS` | 처음 관리자가 될 디스코드 사용자 ID (쉼표로 여러 명). 디스코드 설정 → 고급 → 개발자 모드 켜고 내 프로필 → **ID 복사** |
   | `GUILD_FOUNDED_AT` | 메인 "창설일" (예: `2025.03.02`) |
   | `DISCORD_API_BASE` | `화면 주소/discord-api` (예: `https://yokai.hoidev.cloud/discord-api`). Render 무료 서버 IP가 디스코드에서 429로 막히는 것을 피하려고 Vercel을 거쳐 보냅니다 |
3. 첫 빌드는 5~10분 걸립니다. 끝나면 서버 주소를 확인합니다.
   - **`https://yokai-clan-api.onrender.com` 이 아니면** (이름이 이미 쓰이고 있으면 뒤에 글자가 붙음)
     `frontend/vercel.json` 의 주소 3곳을 실제 주소로 바꿔 push 하세요.
4. 확인: `https://yokai-clan-api.onrender.com/actuator/health` 가 `{"status":"UP"}`

### 1-5. UptimeRobot (깨우기)
Render 무료 서버는 15분 동안 요청이 없으면 잠들고, 깨는 데 1분 가까이 걸립니다.
1. https://uptimerobot.com 가입 → **New monitor** → HTTP(s)
2. URL: `https://yokai-clan-api.onrender.com/actuator/health`, 간격 **5분**
   - 이 주소는 DB를 건드리지 않아서 Neon은 깨우지 않습니다.
   - Render 무료 시간은 월 750시간이라 서버 **1개**를 24시간 켜 둘 수 있습니다. 무료 서버를 하나 더 만들면 시간이 모자랍니다.

### 1-6. 접속
화면 주소로 들어가 디스코드로 로그인하면, `BOOTSTRAP_ADMIN_DISCORD_IDS` 에 적은 계정은 바로 **관리자**가 됩니다.

### 1-7. 백업 (권장)
GitHub 저장소 → Settings → Secrets and variables → Actions → **New repository secret**
- 이름 `NEON_DATABASE_URL`, 값: Neon의 `postgresql://...?sslmode=require` 연결 문자열 그대로

매주 일요일 새벽에 DB 전체(이미지 포함)를 백업해 Actions → **DB backup** 실행 결과에 4주 보관합니다.
Actions 탭에서 **Run workflow** 로 바로 백업할 수도 있습니다.
복원: 백업 파일(`yokai.dump`)을 받아 `pg_restore --clean --if-exists --no-owner -d "<DB 연결 문자열>" yokai.dump`

### 1-8. 도메인 연결 (선택)
1. 도메인 구매 → Vercel 프로젝트 → Settings → **Domains** 에 추가하고 안내대로 DNS 설정
2. Render 환경변수 `FRONTEND_URL`, `DISCORD_REDIRECT_URI` 를 새 도메인으로 바꾸기
3. 디스코드 앱 Redirects 에 새 주소 추가

---

## 2. 업데이트
`main` 에 push 하면 자동으로 배포됩니다.
- `frontend/` 가 바뀌면 Vercel, `backend/` 가 바뀌면 Render 가 다시 빌드합니다.
- GitHub Actions 의 **CI** 가 빌드 · 테스트를 확인합니다.

## 3. 무료 한도와 주의할 점

| 서비스 | 무료 한도 | 넘으면 |
|---|---|---|
| Render | 월 750시간 · 메모리 512MB · 15분 무요청 시 잠듦 | 그달 남은 기간 서버 정지 |
| Neon | 프로젝트당 저장 1GB · 컴퓨트 월 100 CU-hours · 5분 무사용 시 잠듦 | **그달 말까지 DB 정지 (사이트 전체가 멈춤)** |
| Vercel | 개인 · 비상업용 무료 (Hobby) | |

- 관리 화면 위쪽에 **DB 사용량**이 보입니다. 80%를 넘으면 빨갛게 경고합니다.
- 탑승 인증 · 보상 · 동기화 캡처는 **30일 뒤 자동 삭제**됩니다 (`PROOF_RETENTION_DAYS`).
- 무료 한도는 서비스 사정에 따라 바뀔 수 있습니다. 가끔 각 서비스의 요금 페이지를 확인하세요.

---

## 4. 운영 규칙 (코드에 들어 있는 값)

- **주간 기준**: 매주 수요일 05:00 (KST) 시작 · 마감
- **전투력 순위 포인트**: 1~10위 10P · 11~20위 8P · 21~30위 6P · 31~40위 4P · 41~50위 2P
- **콘텐츠 참여**: 요신토별령 3P · 결계지방어 3P · 신기쟁탈전 1P · 미혹의정원 1P (기본 참여, 운영진이 미참여만 표시)
- **레이드 버스**: 남은 횟수 7회 이상(또는 기타 + 사유)이면 인증 캡처와 함께 탑승 신청 → 기사가 같은 레이드 신청에서 최대 3명을 뽑아 출발(파티 4명, 남는 자리는 기사) → 기사가 보상 화면을 올려 정산할 때 탄 사람 10P 차감 · 기사 1명당 +1P. 안 탄 사람은 차감 없이 신청 목록으로 돌아가고, 출발 취소 때도 신청이 그대로 돌아갑니다
- **놀이터 · 도깨비불 룰렛**: 운영진이 회차(상품 · 추첨 시각 · 접수 마감 5/10/30/60분 전 · 최소 인원 · 당첨 방식 첫 번째/N번째/마지막 골인 · 구슬 스킬 · 발동 간격)를 엽니다. 문파원은 1P = 구슬 1개로 마감 전까지 몇 번이든 넣을 수 있고, 넣은 포인트는 돌려받지 않습니다. 마감 때 최소 인원보다 적거나 운영진이 취소하면 전부 돌려줍니다. 상품은 게임 속 아이템만 걸 수 있습니다.
  - 마감 때 서버가 레이스 번호(시드)를 뽑고 레이스를 끝까지 계산해 당첨자와 결과 지문을 저장합니다(`play/RaceSim.java`). 레이스 번호는 추첨 30초 전에 공개되고, 화면(`frontend/src/lib/race.ts`)이 같은 계산을 해서 추첨 시각에 맞춰 모두 같은 장면을 재생합니다. 두 파일은 한 줄씩 같은 계산이라 하나를 고치면 다른 쪽도 똑같이 고치고 `RaceSimTest`(골든 파일)로 확인합니다.
  - 무료 서버가 마감 시각에 잠들어 있으면, 처음 들어온 요청 때 마감 처리가 됩니다(UptimeRobot이 깨워 두면 제때 처리됩니다).
- **주간 MVP**: 확정된 지난주 합계 상위 3명 (동점이면 전투력 순위가 높은 쪽)
- **권한**: 관리자(SUPER) · 문주 · 부문주 · 기사 · 문파원. 동기화 때 게임 직위(문주/부문주/문파원)에 맞춰 바뀌며, 관리자와 기사는 유지됩니다.

포인트 값을 바꾸려면 `backend/src/main/java/com/yokai/clan/weekly/WeeklyService.java` 의 `CONTENTS`, `TIERS` 를 고칩니다.

### 직접 고쳐 쓰는 문구
`frontend/src/site.ts` — 가입 조건, 메인 모집 문구, 검토 기간, 푸터 문의처(디스코드 초대 링크).

---

## 5. 로컬 개발

```bash
# DB
docker run -d --name yokai-pg -e POSTGRES_DB=yokai -e POSTGRES_USER=yokai -e POSTGRES_PASSWORD=yokai -p 5432:5432 postgres:16-alpine

# 서버 (개발용 로그인 켜기 — 디스코드 앱 없이 테스트)
cd backend
DEV_LOGIN=true BOOTSTRAP_ADMIN_DISCORD_IDS=1000 ./gradlew bootRun

# 화면 (http://localhost:5173, /api 는 8080으로 넘김)
cd frontend && npm install && npm run dev
```
`DEV_LOGIN=true` 이면 로그인 화면에 **개발용 로그인** 칸이 나타납니다. 디스코드 ID `1000` 으로 들어가면 관리자입니다.
Render 에서는 `render.yaml` 이 항상 `DEV_LOGIN=false` 로 띄웁니다.

캡처 판독은 Claude API(`claude-haiku-5-5`)를 씁니다. 로컬에서 실제로 돌리려면 환경변수 `ANTHROPIC_API_KEY` 가 필요합니다. 키가 없으면 전투력 동기화만 "키가 설정되지 않았습니다" 오류를 냅니다.

### 디자인 시안 → 화면
`frontend/src/views/*View.tsx` 는 디자인 시안에서 변환한 화면이고, `frontend/src/pages/*Page.tsx` 가 API 데이터를 받아 화면에 넘깁니다.

---

## 6. (선택) 서버 한 대에 전부 올리기
오라클 클라우드 ARM 서버나 집 PC처럼 서버 한 대가 있으면 `docker-compose.yml` 로 DB · 서버 · 화면(Caddy, HTTPS 자동)을 함께 띄울 수 있습니다.
```bash
cp .env.example .env   # DOMAIN, DB_PASSWORD, DISCORD_* 채우기
docker compose up -d --build
```
매일 백업: `scripts/backup.sh` (crontab 등록), 복원: `scripts/restore.sh`

---

## 7. 저작권
비공식 팬 문파 페이지입니다. 게임 이미지 · 도술 아이콘 등 게임 자료의 권리는 SUPERCAT · Kakao Games 에 있습니다.

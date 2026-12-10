# 요괴 문파 홈페이지

도깨비의 세계 · 소운1 서버 **요괴** 문파 홈페이지입니다.
문파원 명부와 전투력 기록, 일정, 레이드 버스, 게시판, 주간 포인트, 관리 화면을 제공합니다.

| 구성 | 기술 |
|---|---|
| 프론트엔드 | React 19 · TypeScript · Vite (`frontend/`) |
| 백엔드 | Spring Boot 3.4 · Java 21 · PostgreSQL 16 · Flyway (`backend/`) |
| 로그인 | 디스코드 OAuth (이름 · 프로필 사진 · ID만 받음) |
| 전투력 인식 | Tesseract OCR (서버에서 처리, 운영진 검토 후 반영) |
| 서버 | 오라클 클라우드 Always Free (ARM) + docker compose + Caddy (HTTPS 자동) |

---

## 1. 처음 배포하기

### 1-1. 오라클 서버 만들기
1. 오라클 클라우드 > Compute > Instances > **Create instance**
   - Image: **Ubuntu 24.04**, Shape: **VM.Standard.A1.Flex (Ampere ARM)** — 2 OCPU / 12GB 정도면 충분합니다 (무료 한도 4 OCPU / 24GB).
   - SSH 키를 내려받아 둡니다.
2. 인스턴스의 VCN > Security List > **Ingress Rules** 에 TCP 80, 443 (Source `0.0.0.0/0`) 추가.
3. 서버 안 방화벽도 엽니다 (오라클 Ubuntu 이미지는 iptables가 막혀 있습니다).
   ```bash
   sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
   sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
   sudo netfilter-persistent save
   ```

### 1-2. 도메인 연결
가장 싼 도메인(.xyz, .site 등 첫해 1~2천 원대)을 사서 DNS에 **A 레코드** `@ → 서버 공인 IP` 를 추가합니다.
Caddy가 Let's Encrypt 인증서를 자동으로 받으므로 DNS가 먼저 연결돼 있어야 합니다.

### 1-3. 디스코드 앱 만들기
1. https://discord.com/developers/applications > **New Application**
2. OAuth2 > **Redirects** 에 `https://<도메인>/login/oauth2/code/discord` 추가
3. Client ID / Client Secret 을 복사해 둡니다 (Secret은 `.env`에만 적고 어디에도 올리지 않기).

### 1-4. 서버에 설치
```bash
# Docker 설치
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER && newgrp docker

# 저장소 받기 (비공개 저장소라면 아래 '배포 키' 참고)
git clone git@github.com:hoi-82/dokkaebi_Yokai_clan_home.git
cd dokkaebi_Yokai_clan_home

# 설정
cp .env.example .env
nano .env          # DOMAIN, DB_PASSWORD, DISCORD_CLIENT_ID/SECRET, BOOTSTRAP_ADMIN_DISCORD_IDS 채우기

# 실행 (처음 빌드는 5~10분)
docker compose up -d --build
docker compose logs -f backend
```
`https://<도메인>` 에 접속해 디스코드로 로그인하면, `BOOTSTRAP_ADMIN_DISCORD_IDS` 에 적은 계정은 바로 **관리자**가 됩니다.

**비공개 저장소 배포 키:** 서버에서 `ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519 -N ""` → `cat ~/.ssh/id_ed25519.pub` 내용을
GitHub 저장소 Settings > Deploy keys 에 (읽기 전용) 추가하면 서버가 저장소를 받을 수 있습니다.

### 1-5. 자동 배포 (선택)
main 브랜치에 push하면 CI(빌드 · 테스트)가 돌고, 통과하면 서버에 접속해 새 버전을 띄웁니다.
저장소 Settings > Secrets and variables > Actions 에 아래를 넣어 두세요.

| 이름 | 값 |
|---|---|
| `SSH_HOST` | 서버 공인 IP |
| `SSH_USER` | `ubuntu` |
| `SSH_KEY` | 서버 접속 개인키 전체 내용 (오라클에서 받은 키) |

### 1-6. 백업
```bash
crontab -e
# 매일 04:10 DB + 업로드 이미지 백업, 14일 보관
10 4 * * * /home/ubuntu/dokkaebi_Yokai_clan_home/scripts/backup.sh >> /home/ubuntu/yokai-backup.log 2>&1
```
복원: `scripts/restore.sh backups/db-YYYYMMDD-HHMM.sql.gz [backups/uploads-YYYYMMDD-HHMM.tar.gz]`
서버 디스크가 통째로 사라질 때를 대비해 `backups/` 를 가끔 내 PC로 내려받아 두는 것을 권합니다 (`scp`).

---

## 2. 운영 규칙 (코드에 들어 있는 값)

- **주간 기준**: 매주 수요일 05:00 (KST) 시작 · 마감
- **전투력 순위 포인트**: 1~10위 10P · 11~20위 8P · 21~30위 6P · 31~40위 4P · 41~50위 2P
- **콘텐츠 참여**: 요신토별령 3P · 결계지방어 3P · 신기쟁탈전 1P · 미혹의정원 1P (기본 참여, 운영진이 미참여만 표시)
- **레이드 버스**: 탑승 10P 차감(인증 캡처 필수) · 출발 전 취소 시 환불 · 운행 완료 시 기사 1명당 +1P
- **주간 MVP**: 확정된 지난주 합계 상위 3명 (동점이면 전투력 순위가 높은 쪽)
- **캡처 보관**: 탑승 인증 · 보상 · 동기화 캡처는 30일 뒤 자동 삭제 (`PROOF_RETENTION_DAYS`)
- **권한**: 관리자(SUPER) · 문주 · 부문주 · 기사 · 문파원. 동기화 때 게임 직위(문주/부문주/문파원)에 맞춰 바뀌며, 관리자와 기사는 유지됩니다.

포인트 값을 바꾸려면 `backend/src/main/java/com/yokai/clan/weekly/WeeklyService.java` 의 `CONTENTS`, `TIERS` 를 고칩니다.

### 직접 고쳐 쓰는 문구
`frontend/src/site.ts` — 가입 조건, 메인 모집 문구, 검토 기간, 푸터 문의처(디스코드 초대 링크).

---

## 3. 로컬 개발

```bash
# DB
docker run -d --name yokai-pg -e POSTGRES_DB=yokai -e POSTGRES_USER=yokai -e POSTGRES_PASSWORD=yokai -p 5432:5432 postgres:16-alpine

# 백엔드 (개발용 로그인 켜기 — 디스코드 앱 없이 테스트)
cd backend
DEV_LOGIN=true BOOTSTRAP_ADMIN_DISCORD_IDS=1000 ./gradlew bootRun

# 프론트엔드 (http://localhost:5173, /api 는 8080으로 프록시)
cd frontend && npm install && npm run dev
```
`DEV_LOGIN=true` 이면 로그인 화면에 **개발용 로그인** 칸이 나타납니다. 디스코드 ID `1000` 으로 들어가면 관리자입니다.
운영 서버에서는 `docker-compose.yml` 이 항상 `DEV_LOGIN=false` 로 띄웁니다.

OCR을 로컬에서 쓰려면 `tesseract-ocr`, `tesseract-ocr-kor` 를 설치해야 합니다 (Docker 이미지에는 들어 있음).

### 디자인 시안 → 화면
`frontend/src/views/*View.tsx` 는 디자인 시안에서 변환한 화면이고, `frontend/src/pages/*Page.tsx` 가 API 데이터를 받아 화면에 넘깁니다.

---

## 4. 저작권
비공식 팬 문파 페이지입니다. 게임 이미지 · 도술 아이콘 등 게임 자료의 권리는 SUPERCAT · Kakao Games 에 있습니다.

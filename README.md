# article — NestJS + Sequelize (PostgreSQL)

Auth: register, login, me (JWT).

## Ishga tushirish
```bash
npm install
# PostgreSQL: CREATE DATABASE article;
# .env ichida DB_PASSWORD va JWT_SECRET ni moslang
npm run start
```
Server: http://localhost:3000 — jadval (`users`) avtomatik yaratiladi.

## Endpointlar
| Metod | Yo'l | Himoya | Body |
|---|---|---|---|
| POST | `/auth/register` | — | `{ name, email, password }` |
| POST | `/auth/login` | — | `{ email, password }` |
| GET | `/auth/me` | Bearer | — |
| PATCH | `/auth/me` | Bearer | `{ name?, password? }` |

Javob: `{ accessToken, user }`. Himoyalangan so'rovlarga `Authorization: Bearer <accessToken>` qo'shiladi.

Nodemailer: `.env` dagi `SMTP_*` to'ldirilsa, ro'yxatdan o'tganda xush kelibsiz xati yuboriladi. To'ldirilmasa, login/register baribir ishlaydi.

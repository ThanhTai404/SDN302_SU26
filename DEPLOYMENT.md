# Deploy Assignment 4: Render + Vercel + MongoDB Atlas

## 1. MongoDB Atlas

1. Tao cluster MongoDB Atlas.
2. Tao database user va password.
3. Network Access: them `0.0.0.0/0` de Render co the ket noi.
4. Lay connection string dang:

```txt
mongodb+srv://<username>:<password>@<cluster-url>/SimpleQuiz?retryWrites=true&w=majority
```

Dung connection string nay cho bien moi truong `MONGO_URI` tren Render.

## 2. Backend tren Render

Tao Web Service moi tu GitHub repo:

- Root Directory: `Assignment 4/server`
- Runtime: `Node`
- Build Command: `npm install`
- Start Command: `npm start`
- Health Check Path: `/health`

Environment variables:

```txt
NODE_ENV=production
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/SimpleQuiz?retryWrites=true&w=majority
JWT_SECRET=<chuoi-bi-mat-dai>
CLIENT_URL=https://<ten-du-an-fe>.vercel.app
```

Sau khi deploy xong, kiem tra:

```txt
https://<ten-service-render>.onrender.com/health
```

Neu tra ve `{ "status": "ok" }` la backend da chay.

## 3. Seed du lieu mau len Atlas

Sau khi Render da co `MONGO_URI`, co 2 cach seed:

### Cach nhanh tren may local

Sua `Assignment 4/server/.env`:

```txt
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/SimpleQuiz?retryWrites=true&w=majority
JWT_SECRET=<giong-hoac-khac-render>
CLIENT_URL=http://localhost:5173
```

Chay:

```bash
cd "Assignment 4/server"
npm run seed
```

Tai khoan mau:

```txt
admin / admin123
student / student123
```

## 4. Frontend tren Vercel

Import GitHub repo vao Vercel:

- Framework Preset: `Vite`
- Root Directory: `Assignment 4/client`
- Build Command: `npm run build`
- Output Directory: `dist`

Environment variable:

```txt
VITE_API_URL=https://<ten-service-render>.onrender.com
```

Deploy lai frontend sau khi them env.

## 5. Cap nhat CORS sau khi co link Vercel

Tren Render, sua:

```txt
CLIENT_URL=https://<ten-du-an-fe>.vercel.app
```

Neu dung ca preview domain cua Vercel, co the khai bao nhieu origin cach nhau bang dau phay:

```txt
CLIENT_URL=https://simplequiz.vercel.app,https://simplequiz-git-main-yourname.vercel.app
```

Redeploy backend sau khi sua env.

## 6. Checklist test sau deploy

- Mo `https://<render-url>/health`.
- Mo frontend Vercel.
- Dang nhap `student / student123`.
- Vao dashboard, thay danh sach quiz.
- Lam quiz va xem result.
- Dang xuat, dang nhap `admin / admin123`.
- Vao admin dashboard.
- Them/sua/xoa question.
- Tao quiz va gan question.

## 7. Loi thuong gap

- Frontend bao Network Error: kiem tra `VITE_API_URL` tren Vercel.
- Backend bi CORS: kiem tra `CLIENT_URL` tren Render phai dung domain Vercel.
- MongoDB connect failed: kiem tra Atlas Network Access va username/password trong `MONGO_URI`.
- Render free service ngu lan dau: request dau tien co the cham 30-60 giay.

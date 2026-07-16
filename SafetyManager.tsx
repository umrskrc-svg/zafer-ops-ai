import LoginForm from "./LoginForm";

export default function GirisPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-navy px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gold flex items-center justify-center text-navy text-3xl font-extrabold shadow-lg">
            Z
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-white">
            ZAFER OPS AI
          </h1>
          <p className="text-gold/90 text-sm mt-1">
            Zafer Havalimani Operasyon Yonetimi
          </p>
        </div>
        <div className="card">
          <LoginForm />
        </div>
        <p className="text-center text-white/60 text-xs mt-6">
          Yetkisiz erisim yasaktir. LTBZ / KZR
        </p>
      </div>
    </main>
  );
}

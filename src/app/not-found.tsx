import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="fade-in mx-auto max-w-xl">
      <div className="card px-6 py-14 text-center sm:px-10">
        <p className="label">404</p>
        <h1 className="h-section mt-2">Хуудас олдсонгүй</h1>
        <p className="mt-3 text-[15px] text-muted">Хичээл эсвэл асуултын холбоо буруу байна.</p>
        <div className="mt-8 flex justify-center">
          <Link href="/" className="btn btn-primary">
            Нүүр хуудас
          </Link>
        </div>
      </div>
    </div>
  );
}

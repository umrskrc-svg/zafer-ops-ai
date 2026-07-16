import LetterBuilder from "./LetterBuilder";

export default function YazismalarPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Resmi Yazi Taslagi</h1>
        <p className="text-gray-500 text-sm">
          Resmi yazisma kurallarina uygun taslak olusturun, kopyalayin ve
          Word'e yapistirin.
        </p>
      </div>
      <LetterBuilder />
    </div>
  );
}

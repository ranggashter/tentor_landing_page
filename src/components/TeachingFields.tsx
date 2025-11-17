import { BookOpen, Dumbbell, Music, Calculator, PenTool, FileText, Languages } from 'lucide-react';
import { useContent } from '../content/ContentContext';

const iconMap: Record<string, any> = {
  BookOpen,
  Dumbbell,
  Music,
  Calculator,
  PenTool,
  FileText,
  Languages,
};

function TeachingFields() {
  const { content } = useContent();
  const defaults = [
    { icon: 'BookOpen', title: 'Akademik', description: 'Matematika, IPA, IPS, dan mata pelajaran sekolah lainnya' },
    { icon: 'Dumbbell', title: 'Olahraga', description: 'Renang, sepak bola, basket, dan berbagai cabang olahraga' },
    { icon: 'Music', title: 'Musik', description: 'Piano, gitar, vokal, dan alat musik lainnya' },
    { icon: 'Calculator', title: 'Jarimatika', description: 'Metode berhitung cepat untuk anak usia dini' },
    { icon: 'PenTool', title: 'Calistung', description: 'Membaca, menulis, dan berhitung untuk anak TK & SD awal' },
    { icon: 'FileText', title: 'Persiapan Ujian', description: 'UTBK, SBMPTN, UN, dan ujian masuk perguruan tinggi' },
    { icon: 'Languages', title: 'Bahasa', description: 'Inggris, Mandarin, Jepang, Korea, dan bahasa asing lainnya*' },
  ];
  const fields = (content.teachingFields && content.teachingFields.length > 0)
    ? content.teachingFields.map((f: any, i: number) => ({
        icon: iconMap[f.icon || defaults[i % defaults.length]?.icon || 'BookOpen'] || BookOpen,
        title: f.title || defaults[i % defaults.length]?.title,
        description: f.description || defaults[i % defaults.length]?.description,
      }))
    : defaults.map((d) => ({ icon: iconMap[d.icon] || BookOpen, title: d.title, description: d.description }));

  return (
    <section className="py-20 bg-gradient-to-br from-blue-50 via-sky-50 to-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Bidang Pengajaran
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Berbagai bidang yang bisa Anda ajarkan sesuai dengan keahlian dan passion Anda
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {fields.map((field, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-6 hover:shadow-lg transition-shadow border border-gray-100"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                <field.icon className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                {field.title}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {field.description}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 max-w-3xl mx-auto">
          <p className="text-sm text-gray-700 text-center">
            <span className="font-semibold">*Catatan untuk Bahasa:</span> Tentor membawa kompetensi bahasa yang sudah dimiliki.
            Kami menyediakan sistem, platform, dan siswa untuk Anda.
          </p>
        </div>
      </div>
    </section>
  );
}

export default TeachingFields;

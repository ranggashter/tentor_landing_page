import { GraduationCap } from 'lucide-react';
import { useContent } from '../content/ContentContext';

function Hero() {
  const { content } = useContent();
  const title = content.hero?.title ?? 'Gabung Jadi Tentor Profesional di';
  const brandName = content.hero?.brandName ?? 'BimbelCerdas';
  const subtitle = content.hero?.subtitle ?? 'Ajar siswa dari jenjang TK, SD, SMP, SMA/SMK hingga Mahasiswa dengan sistem fleksibel dan penghasilan kompetitif.';
  const ctaText = content.hero?.ctaText ?? 'Daftar Jadi Tentor Sekarang';
  const imageUrl = content.hero?.imageUrl ?? 'https://images.pexels.com/photos/5212345/pexels-photo-5212345.jpeg?auto=compress&cs=tinysrgb&w=800';

  const scrollToForm = () => {
    document.getElementById('registration-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative bg-gradient-to-br from-sky-50 via-white to-blue-50 pt-20 pb-32">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium">
              <GraduationCap className="w-4 h-4" />
              <span>Bergabung dengan Tentor Profesional Lainnya</span>
            </div>

            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
              {title} <span className="text-blue-600">{brandName}</span>
            </h1>

            <p className="text-xl text-gray-600 leading-relaxed">
              {subtitle}
            </p>

            <button
              onClick={scrollToForm}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl text-lg font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
            >
              {ctaText}
            </button>
          </div>

          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <img
                src={imageUrl}
                alt="Tentor mengajar siswa"
                className="w-full h-auto object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-6 max-w-xs">
              <p className="text-3xl font-bold text-blue-600">{content.hero?.highlightCountText ?? '1000+'}</p>
              <p className="text-gray-600 font-medium">Tentor Aktif</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;

import { UserPlus, CheckCircle, Rocket } from 'lucide-react';
import { useContent } from '../content/ContentContext';

const defaultIcons = [UserPlus, CheckCircle, Rocket];

function HowToJoin() {
  const { content } = useContent();
  const defaultSteps = [
    { icon: UserPlus, title: 'Daftar', description: 'Isi formulir pendaftaran dengan data diri dan keahlian Anda' },
    { icon: CheckCircle, title: 'Verifikasi', description: 'Tim kami akan verifikasi data dan menghubungi Anda dalam 1x24 jam' },
    { icon: Rocket, title: 'Mulai Mengajar', description: 'Setelah terverifikasi, Anda siap menerima siswa dan mulai mengajar' },
  ];
  const steps = (content.howToJoin?.steps && content.howToJoin.steps.length > 0)
    ? content.howToJoin.steps.map((s, i) => ({ icon: defaultIcons[i % defaultIcons.length], title: s.title || defaultSteps[i % defaultSteps.length].title, description: s.description || defaultSteps[i % defaultSteps.length].description }))
    : defaultSteps;

  return (
    <section className="py-20 bg-gradient-to-br from-blue-600 to-sky-700 text-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-bold mb-4">
            Cara Bergabung
          </h2>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto">
            Proses pendaftaran yang mudah dan cepat. Hanya 3 langkah untuk memulai karir mengajar Anda!
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 h-full border border-white/20 hover:bg-white/20 transition-all">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 mx-auto">
                  <step.icon className="w-8 h-8 text-blue-600" />
                </div>

                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center font-bold text-gray-900 text-lg shadow-lg">
                  {index + 1}
                </div>

                <h3 className="text-2xl font-bold mb-3 text-center">
                  {step.title}
                </h3>
                <p className="text-blue-100 leading-relaxed text-center">
                  {step.description}
                </p>
              </div>

              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-1/2 -right-6 lg:-right-10 transform -translate-y-1/2 w-12 lg:w-20 h-0.5 bg-white/30">
                  <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-8 border-l-white/50"></div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowToJoin;

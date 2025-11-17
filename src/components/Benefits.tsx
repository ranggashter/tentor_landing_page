import { Clock, DollarSign, Users, HeartHandshake, Headphones } from 'lucide-react';
import { useContent } from '../content/ContentContext';

const iconMap: Record<string, any> = {
  Clock,
  DollarSign,
  Users,
  HeartHandshake,
  Headphones,
};

function Benefits() {
  const { content } = useContent();
  const defaults = [
    { icon: 'Clock', title: 'Jadwal Fleksibel', description: 'Atur jadwal mengajar sesuai waktu luang Anda. Kerja sambilan atau full-time, semua bisa!', iconLabel: 'Jadwal' },
    { icon: 'DollarSign', title: 'Penghasilan Jelas', description: 'Sistem pembayaran transparan dengan rate kompetitif. Semakin banyak mengajar, semakin besar penghasilan.', iconLabel: 'Penghasilan' },
    { icon: 'Users', title: 'Sistem Pemasaran Murid', description: 'Kami yang carikan murid untuk Anda. Fokus mengajar, biarkan kami yang handle pemasaran.', iconLabel: 'Murid' },
    { icon: 'HeartHandshake', title: 'Komunitas Tentor', description: 'Bergabung dengan komunitas tentor profesional dan saling berbagi pengalaman mengajar.', iconLabel: 'Komunitas' },
    { icon: 'Headphones', title: 'Dukungan Admin', description: 'Tim admin siap membantu Anda kapan pun. Dari jadwal, pembayaran, hingga koordinasi dengan murid.', iconLabel: 'Dukungan' },
  ];

  const benefits = (content.benefits && content.benefits.length > 0)
    ? content.benefits.map((b, i) => ({
        icon: iconMap[b.icon || defaults[i]?.icon || 'Clock'] || Clock,
        iconLabel: b.iconLabel || defaults[i]?.iconLabel,
        title: b.title || defaults[i]?.title,
        description: b.description || defaults[i]?.description,
      }))
    : defaults.map((d) => ({
        icon: iconMap[d.icon] || Clock,
        iconLabel: d.iconLabel,
        title: d.title,
        description: d.description,
      }));

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Kenapa Bergabung dengan Kami?
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Dapatkan berbagai keuntungan dan kemudahan sebagai tentor profesional di BimbelCerdas
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              className="bg-gradient-to-br from-blue-50 to-sky-50 rounded-2xl p-8 hover:shadow-xl transition-shadow"
            >
              <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center mb-2">
                <benefit.icon className="w-7 h-7 text-white" />
              </div>
              {benefit.iconLabel && (
                <div className="text-xs text-blue-700 font-medium mb-3">{benefit.iconLabel}</div>
              )}
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {benefit.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Benefits;

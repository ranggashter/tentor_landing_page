import { Baby, School, Users2, GraduationCap } from 'lucide-react';

const iconMap: Record<string, any> = { Baby, School, Users2, GraduationCap };

function StudentLevels() {
  const levels = [
    { 
      icon: iconMap['Baby'], 
      title: 'TK', 
      description: 'Taman Kanak-Kanak', 
      color: 'from-pink-500 to-rose-500' 
    },
    { 
      icon: iconMap['School'], 
      title: 'SD', 
      description: 'Sekolah Dasar', 
      color: 'from-yellow-500 to-amber-500' 
    },
    { 
      icon: iconMap['Users2'], 
      title: 'SMP/MTS', 
      description: 'Sekolah Menengah Pertama', 
      color: 'from-green-500 to-emerald-500' 
    },
    { 
      icon: iconMap['Users2'], 
      title: 'SMA/SMK/MA', 
      description: 'Sekolah Menengah Atas/Kejuruan', 
      color: 'from-blue-500 to-cyan-500' 
    },
    { 
      icon: iconMap['GraduationCap'], 
      title: 'Kuliah', 
      description: 'Mahasiswa Perguruan Tinggi', 
      color: 'from-purple-500 to-indigo-500' 
    },
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Jenjang Siswa yang Bisa Anda Ajar
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Dari anak usia dini hingga mahasiswa, semua level tersedia untuk Anda
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {levels.map((level, index) => (
            <div
              key={index}
              className="relative group"
            >
              <div className="bg-white rounded-2xl p-8 border-2 border-gray-100 hover:border-blue-200 transition-all h-full flex flex-col items-center text-center group-hover:shadow-lg">
                <div className={`w-16 h-16 bg-gradient-to-br ${level.color} rounded-2xl flex items-center justify-center mb-4 transform group-hover:scale-110 transition-transform`}>
                  <level.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {level.title}
                </h3>
                <p className="text-sm text-gray-600">
                  {level.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default StudentLevels;
import { Quote } from 'lucide-react';
import { useContent } from '../content/ContentContext';
import { useState, useEffect } from 'react';
import { updateContent } from '../content/content';

function Testimonials() {
  const { content, refresh } = useContent();
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [isReordering, setIsReordering] = useState(false);
  const [imageErrors, setImageErrors] = useState<{[key: string]: boolean}>({});
  const [isLoading, setIsLoading] = useState(true);

  // Default data - HANYA digunakan jika tidak ada data dari content
  const defaultTestimonials = [
    {
      id: '1',
      name: 'Ibu Sarah Amelia',
      role: 'Tentor Matematika SMA',
      imageUrl: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200',
      text: 'Bergabung dengan BimbelCerdas adalah keputusan terbaik. Jadwal fleksibel, penghasilan stabil, dan yang terpenting, saya bisa berbagi ilmu dengan banyak siswa. Tim admin juga sangat responsif!',
    },
    {
      id: '2',
      name: 'Bapak Rudi Hartono',
      role: 'Tentor Bahasa Inggris & TOEFL',
      imageUrl: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=200',
      text: 'Sistem pemasaran murid dari BimbelCerdas sangat membantu. Saya tidak perlu susah cari siswa sendiri. Tinggal fokus mengajar dan memberikan yang terbaik. Highly recommended!',
    },
    {
      id: '3',
      name: 'Ibu Dina Puspita',
      role: 'Tentor Piano & Vokal',
      imageUrl: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200',
      text: 'Sebagai ibu rumah tangga, BimbelCerdas memberikan kesempatan untuk tetap berkarya. Jadwal bisa disesuaikan dengan waktu anak-anak. Penghasilan tambahan yang sangat membantu keluarga.',
    },
  ];

  // Sync testimonials dengan content dari context
  useEffect(() => {
    setIsLoading(true);

    if (!content || Object.keys(content).length === 0) {
      setIsLoading(false);
      return;
    }

    if (content.testimonials && 
        Array.isArray(content.testimonials) && 
        content.testimonials.length > 0) {
      
      const testimonialsWithId = content.testimonials
        .filter((t: any) => t && (t.name || t.text))
        .map((t: any, index: number) => ({
          id: t.id || `content-${index}-${Date.now()}`,
          name: t.name || 'Nama tidak tersedia',
          role: t.role || '',
          text: t.text || 'Testimonial tidak tersedia',
          image: t.image || '',
          imageUrl: t.imageUrl || ''
        }));
      
      if (testimonialsWithId.length > 0) {
        setTestimonials(testimonialsWithId);
      } else {
        setTestimonials(defaultTestimonials);
      }
    } else {
      setTestimonials(defaultTestimonials);
    }
    
    setIsLoading(false);
  }, [content.testimonials]);

  const handleImageError = (testimonialId: string) => {
    setImageErrors(prev => ({
      ...prev,
      [testimonialId]: true
    }));
  };

  // Handle drag start
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    setIsReordering(true);
  };

  // Handle drag over
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  // Handle drop
  const handleDrop = async (e: React.DragEvent<HTMLDivElement>, targetIndex: number) => {
    e.preventDefault();
    
    if (draggedIndex === null || draggedIndex === targetIndex) {
      setIsReordering(false);
      return;
    }

    const newTestimonials = [...testimonials];
    const [draggedItem] = newTestimonials.splice(draggedIndex, 1);
    newTestimonials.splice(targetIndex, 0, draggedItem);
    
    setTestimonials(newTestimonials);
    setDraggedIndex(null);
    setIsReordering(false);

    try {
      await updateContent({
        hero: content.hero || {},
        benefits: content.benefits || [],
        teachingFields: content.teachingFields || [],
        testimonials: newTestimonials,
        registration: content.registration || {},
        howToJoin: content.howToJoin || {},
        footer: content.footer || {},
      });
      
      await refresh();
    } catch (error) {
      console.error('Gagal menyimpan urutan testimonials:', error);
      await refresh();
    }
  };

  // Handle drag end
  const handleDragEnd = () => {
    setDraggedIndex(null);
    setIsReordering(false);
  };

  // Mendapatkan sumber gambar dengan prioritas yang benar
  const getImageSource = (testimonial: any): string | null => {
    // PRIORITAS 1: Base64 image (dari upload di admin dashboard)
    if (testimonial.image && 
        typeof testimonial.image === 'string' && 
        testimonial.image.trim() !== '') {
      return testimonial.image;
    }
    
    // PRIORITAS 2: URL image (dari field imageUrl di admin dashboard)
    if (testimonial.imageUrl && 
        typeof testimonial.imageUrl === 'string' && 
        testimonial.imageUrl.trim() !== '') {
      return testimonial.imageUrl;
    }

    return null;
  };

  // Fungsi untuk mengecek apakah ada gambar yang valid
  const hasValidImage = (testimonial: any): boolean => {
    const source = getImageSource(testimonial);
    return source !== null && source !== '';
  };

  // Loading state
  if (isLoading) {
    return (
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/3 mx-auto mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto mb-16"></div>
              
              <div className="grid md:grid-cols-3 gap-8">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-gray-100 rounded-2xl p-8 h-64 animate-pulse">
                    <div className="h-6 bg-gray-200 rounded mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Kata Mereka yang Sudah Bergabung
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Dengar langsung pengalaman para tentor profesional di BimbelCerdas
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((t: any, index: number) => {
            const imageSource = getImageSource(t);
            const hasImageAvailable = hasValidImage(t);
            const testimonialId = t.id || `testimonial-${index}`;

            return (
              <div
                key={testimonialId}
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnd={handleDragEnd}
                className={`
                  bg-gradient-to-br from-blue-50 to-sky-50 rounded-2xl p-8 relative 
                  hover:shadow-lg transition-all duration-300 cursor-grab
                  ${draggedIndex === index ? 'opacity-50 scale-95 bg-blue-100' : 'opacity-100'}
                  hover:scale-105 active:cursor-grabbing
                  border-2 ${draggedIndex === index ? 'border-blue-400 border-dashed' : 'border-transparent'}
                  transform transition-all duration-200 ease-in-out
                `}
              >
                <Quote className="w-10 h-10 text-blue-300 mb-4" />
                <p className="text-gray-700 leading-relaxed mb-6 italic">
                  "{t.text}"
                </p>
                
                {/* Bagian Gambar */}
                <div className="flex items-center gap-4">
                  {hasImageAvailable && !imageErrors[testimonialId] ? (
                    <img
                      src={imageSource || ''}
                      alt={t.name}
                      className="w-14 h-14 rounded-full object-cover border-2 border-blue-200"
                      onError={() => handleImageError(testimonialId)}
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-100 to-sky-100 border-2 border-blue-200 flex items-center justify-center">
                      <span className="text-blue-600 text-xs font-medium">
                        {t.name ? t.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'FT'}
                      </span>
                    </div>
                  )}
                  <div>
                    <h4 className="font-bold text-gray-900">{t.name}</h4>
                    {t.role && (
                      <p className="text-sm text-gray-600">{t.role}</p>
                    )}
                  </div>
                </div>
                
                {/* Drag handle indicator */}
                <div className="absolute top-4 right-4 text-blue-400 opacity-60 hover:opacity-100 transition-opacity">
                  <div className="flex flex-col cursor-grab">
                    <span className="text-xs">⋮</span>
                    <span className="text-xs">⋮</span>
                  </div>
                </div>

                {/* Position indicator */}
                <div className="absolute bottom-4 right-4 text-xs text-blue-400 bg-blue-100 px-2 py-1 rounded-full">
                  #{index + 1}
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty state */}
        {testimonials.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <div className="bg-gray-100 rounded-2xl p-8 max-w-md mx-auto">
              <Quote className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                Belum ada testimonial
              </h3>
              <p className="text-gray-500 text-sm">
                Testimonial akan ditampilkan di sini setelah ditambahkan melalui dashboard admin.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default Testimonials;
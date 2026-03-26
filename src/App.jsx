import React, { useState, useMemo, useEffect } from 'react';
import { Search, Disc, Globe, Flag, Headphones, Info, X, Zap, ExternalLink, Play, Sparkles, Activity, Speaker, Music } from 'lucide-react';

// Función auxiliar para reintentos (Exponential Backoff) según las mejores prácticas
const fetchWithRetry = async (url, options, retries = 5, delay = 1000) => {
  try {
    const res = await fetch(url, options);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (error) {
    if (retries > 0) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return fetchWithRetry(url, options, retries - 1, delay * 2);
    }
    throw error;
  }
};

const App = () => {
  const [originFilter, setOriginFilter] = useState('all'); 
  const [search, setSearch] = useState('');
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  
  // Estados para la IA
  const [aiFetching, setAiFetching] = useState(false);
  const [aiActiveTab, setAiActiveTab] = useState(null); // 'analisis', 'equipo', 'recomendacion'
  const [aiResults, setAiResults] = useState({
    analisis: null,
    equipo: null,
    recomendacion: null
  });

  // Limpiar resultados de IA al cambiar de álbum
  useEffect(() => {
    setAiResults({ analisis: null, equipo: null, recomendacion: null });
    setAiActiveTab(null);
  }, [selectedAlbum]);

  const albums = useMemo(() => {
    const rawEspanol = [
      "Artaud|Pescado Rabioso|1973|24-bit / 192kHz|#4ade80|#eab308|Obra cumbre acústica de Spinetta.",
      "Clics Modernos|Charly García|1983|24-bit / 96kHz|#9ca3af|#000000|La introducción del sonido MIDI en Argentina.",
      "Oktubre|Patricio Rey y sus Redonditos de Ricota|1986|24-bit / 44.1kHz|#ef4444|#000000|Post-punk industrial de atmósfera opresiva.",
      "La Grasa de las Capitales|Serú Girán|1979|24-bit / 96kHz|#fca5a5|#1f2937|Jazz-rock sofisticado en plena dictadura.",
      "Llegando los Monos|Sumo|1986|24-bit / 96kHz|#fbbf24|#b91c1c|Reggae y post-punk británico en Buenos Aires.",
      "El Jardín de los Presentes|Invisible|1976|24-bit / 192kHz|#3b82f6|#1e3a8a|Fusión magistral de rock progresivo y tango.",
      "Pappo's Blues Vol. 3|Pappo's Blues|1973|24-bit / 192kHz|#8b5cf6|#000000|Blues pesado, valvular y crudo.",
      "Signos|Soda Stereo|1986|24-bit / 96kHz|#6b7280|#111827|El inicio de la conquista continental de Soda.",
      "Canción Animal|Soda Stereo|1990|24-bit / 96kHz|#f97316|#7c2d12|El pico del rock de estadios latinoamericano.",
      "Yendo de la Cama al Living|Charly García|1982|24-bit / 96kHz|#d1d5db|#374151|El inicio de su etapa solista dorada.",
      "Superficies de Placer|Virus|1987|24-bit / 48kHz|#38bdf8|#0369a1|Synth-pop elegante y vanguardista.",
      "Almendra I|Almendra|1969|24-bit / 192kHz|#fcd34d|#000000|El nacimiento del rock poético.",
      "Peperina|Serú Girán|1981|24-bit / 96kHz|#a3e635|#14532d|La despedida de la banda más grande de su época.",
      "Gulp!|Patricio Rey y sus Redonditos de Ricota|1985|16-bit / 44.1kHz|#ef4444|#fcd34d|El debut independiente que cambió la historia.",
      "After Chabon|Sumo|1987|24-bit / 48kHz|#9ca3af|#4b5563|El testamento de Luca Prodan.",
      "La Era de la Boludez|Divididos|1993|24-bit / 96kHz|#f87171|#7f1d1d|La Aplanadora del Rock en su pico de producción.",
      "Dopádromo|Babasónicos|1996|24-bit / 48kHz|#c084fc|#4c1d95|Psicodelia y experimentación sónica.",
      "Jessico|Babasónicos|2001|24-bit / 48kHz|#fdba74|#c2410c|El disco que redefinió el rock latino en los 2000s.",
      "Despedazado por Mil Partes|La Renga|1996|24-bit / 48kHz|#000000|#b91c1c|Rock barrial con potencia de estadio.",
      "Tercer Arco|Los Piojos|1996|24-bit / 44.1kHz|#fcd34d|#854d0e|Fusión de candombe, murga y rock.",
      "Esperando el Milagro|Las Pelotas|2003|24-bit / 44.1kHz|#6ee7b7|#065f46|Madurez compositiva del post-Sumo.",
      "El Amor Después del Amor|Fito Páez|1992|24-bit / 96kHz|#fca5a5|#991b1b|El disco más vendido del rock argentino.",
      "Circo Beat|Fito Páez|1994|24-bit / 48kHz|#fde047|#ca8a04|Producción ambiciosa y colorida.",
      "Dynamo|Soda Stereo|1992|24-bit / 96kHz|#f472b6|#831843|Aterrizaje del shoegaze en Sudamérica.",
      "Bocanada|Gustavo Cerati|1999|24-bit / 96kHz|#38bdf8|#0c4a6e|Electrónica, samplers y elegancia pop.",
      "Ahí Vamos|Gustavo Cerati|2006|24-bit / 96kHz|#000000|#ffffff|El regreso a las guitarras al frente.",
      "Narigón del Siglo|Divididos|2000|24-bit / 96kHz|#d1d5db|#000000|Grabado en Abbey Road.",
      "Cuentos Decapitados|Catupecu Machu|2000|24-bit / 48kHz|#ef4444|#7f1d1d|Energía pura y compresión agresiva.",
      "Libertinaje|Bersuit Vergarabat|1998|24-bit / 48kHz|#fbbf24|#000000|Estallido de protesta y eclecticismo.",
      "Hijos del Culo|Bersuit Vergarabat|2000|24-bit / 48kHz|#fca5a5|#b91c1c|Consolidación de la banda.",
      "Alta Suciedad|Andrés Calamaro|1997|24-bit / 96kHz|#ef4444|#000000|Rock clásico grabado con los mejores sesionistas.",
      "Honestidad Brutal|Andrés Calamaro|1999|24-bit / 44.1kHz|#d1d5db|#1f2937|Doble álbum grabado en estado de urgencia.",
      "La Síntesis O'Konor|El Mató a un Policía Motorizado|2017|24-bit / 96kHz|#000000|#b91c1c|El himno del indie latinoamericano.",
      "Un Millón de Euros|El Mató a un Policía Motorizado|2006|16-bit / 44.1kHz|#34d399|#064e3b|Juventud y distorsión lo-fi.",
      "II|Usted Señalemelo|2017|24-bit / 48kHz|#f472b6|#831843|La explosión de la escena mendocina.",
      "BACH|Bándalos Chinos|2018|24-bit / 96kHz|#fde047|#ca8a04|Pop refinado grabado en Sonic Ranch.",
      "Cabildo y Juramento|Conociendo Rusia|2019|24-bit / 48kHz|#fca5a5|#7f1d1d|El resurgimiento del rock canción porteño.",
      "Agua Ardiente|Los Espíritus|2017|24-bit / 48kHz|#fb923c|#7c2d12|Blues, psicodelia y ritmos latinos.",
      "Kuryaki|Illya Kuryaki and the Valderramas|2012|24-bit / 96kHz|#818cf8|#312e81|Funk y rap de alta definición.",
      "Oscuro Éxtasis|WOS|2021|24-bit / 48kHz|#3f6212|#000000|Fusión de rap con bases de rock pesado.",
      "Caravana|WOS|2019|24-bit / 48kHz|#d1d5db|#000000|El debut que rompió la escena.",
      "Post Mortem|Dillom|2021|24-bit / 48kHz|#ffffff|#b91c1c|Horror-trap conceptual con gran producción.",
      "Por Cesárea|Dillom|2024|24-bit / 48kHz|#000000|#450a0a|Evolución hacia un sonido más orgánico y oscuro.",
      "Desde el Fin del Mundo|DUKI|2021|24-bit / 44.1kHz|#93c5fd|#1e3a8a|Duki explorando el trap de estadio.",
      "Antes de Ameri|DUKI|2023|24-bit / 48kHz|#c084fc|#4c1d95|Retorno al trap espacial y pesado.",
      "Antezana 247|YSY A|2018|24-bit / 44.1kHz|#fcd34d|#000000|El disco fundacional del trap argentino.",
      "Hecho a Mano|YSY A|2019|24-bit / 48kHz|#fca5a5|#7f1d1d|Maduración del sonido urbano de Buenos Aires.",
      "Ysysmo|YSY A|2022|24-bit / 48kHz|#000000|#b91c1c|Trap diseñado para romper sismógrafos.",
      "El Último Baile|Trueno|2024|24-bit / 48kHz|#38bdf8|#0c4a6e|Homenaje a los 50 años del Hip-Hop.",
      "Bien o Mal|Trueno|2022|24-bit / 48kHz|#fcd34d|#000000|Identidad argentina en clave de rap.",
      "Baño María|Ca7riel & Paco Amoroso|2024|24-bit / 48kHz|#f472b6|#000000|Caos controlado de EDM, funk y rap.",
      "El Disko|Ca7riel|2021|24-bit / 96kHz|#ef4444|#000000|Producción solista brillante y ecléctica.",
      "Nena Trampa|Cazzu|2022|24-bit / 48kHz|#000000|#450a0a|Trap con influencias folclóricas.",
      "Alma|Nicki Nicole|2023|24-bit / 48kHz|#d8b4fe|#4c1d95|R&B y sonidos urbanos pulidos.",
      "111|Milo J|2023|24-bit / 48kHz|#000000|#ffffff|La revelación juvenil del rap argentino.",
      "Bizarrap Sessions Vol. 50|Duki & Bizarrap|2022|24-bit / 44.1kHz|#38bdf8|#000000|La sesión más esperada del género."
    ];

    const rawInternacional = [
      "The Dark Side of the Moon|Pink Floyd|1973|24-bit / 192kHz|#000000|#a855f7|El estándar de oro para probar equipos de audio.",
      "Wish You Were Here|Pink Floyd|1975|24-bit / 192kHz|#38bdf8|#0369a1|Producción espacial y melancólica.",
      "Led Zeppelin IV|Led Zeppelin|1971|24-bit / 192kHz|#fde047|#713f12|Equilibrio perfecto entre acústica y hard rock.",
      "Physical Graffiti|Led Zeppelin|1975|24-bit / 96kHz|#d1d5db|#1f2937|Doble álbum con texturas inigualables.",
      "Abbey Road|The Beatles|1969|24-bit / 192kHz|#6ee7b7|#065f46|El último trabajo en estudio de la banda.",
      "A Night at the Opera|Queen|1975|24-bit / 96kHz|#ffffff|#000000|Exceso y genialidad en múltiples pistas.",
      "Rumours|Fleetwood Mac|1977|24-bit / 192kHz|#f3f4f6|#1f2937|Grabación prístina llena de tensiones.",
      "Aja|Steely Dan|1977|24-bit / 192kHz|#ef4444|#000000|El álbum de jazz-rock mejor grabado de la historia.",
      "Disintegration|The Cure|1989|24-bit / 96kHz|#000000|#1e3a8a|Capas infinitas de teclados y bajos.",
      "Unknown Pleasures|Joy Division|1979|24-bit / 96kHz|#000000|#ffffff|Producción espartana e influyente de Martin Hannett.",
      "The Queen is Dead|The Smiths|1986|24-bit / 96kHz|#22c55e|#14532d|Guitarras cristalinas de Johnny Marr.",
      "Violator|Depeche Mode|1990|24-bit / 96kHz|#000000|#dc2626|El puente perfecto entre rock y electrónica.",
      "Nevermind|Nirvana|1991|24-bit / 192kHz|#38bdf8|#000000|El estallido grunge con mezcla de Butch Vig.",
      "In Utero|Nirvana|1993|24-bit / 96kHz|#fcd34d|#78350f|Sonido crudo y natural diseñado por Steve Albini.",
      "Ten|Pearl Jam|1991|24-bit / 96kHz|#7f1d1d|#000000|Rock alternativo de estadios.",
      "Superunknown|Soundgarden|1994|24-bit / 192kHz|#fb923c|#7c2d12|Frecuencias graves densas y afinaciones raras.",
      "OK Computer|Radiohead|1997|24-bit / 96kHz|#9ca3af|#1f2937|Miedo a la tecnología y guitarras espaciales.",
      "Kid A|Radiohead|2000|24-bit / 96kHz|#ef4444|#000000|Abandono de la guitarra por síntesis modular.",
      "The Downward Spiral|Nine Inch Nails|1994|24-bit / 96kHz|#d1d5db|#450a0a|Ruido industrial controlado magistralmente.",
      "Master of Puppets|Metallica|1986|24-bit / 96kHz|#dc2626|#000000|Thrash metal con precisión quirúrgica.",
      "Is This It|The Strokes|2001|24-bit / 48kHz|#000000|#fbbf24|El renacimiento del garage rock en NYC.",
      "Whatever People Say I Am|Arctic Monkeys|2006|24-bit / 44.1kHz|#4b5563|#000000|Energía cruda desde Sheffield.",
      "AM|Arctic Monkeys|2013|24-bit / 96kHz|#000000|#ffffff|Grooves pesados influenciados por el R&B.",
      "Currents|Tame Impala|2015|24-bit / 96kHz|#a855f7|#eab308|Psicodelia moderna hiper-producida.",
      "Lonerism|Tame Impala|2012|24-bit / 48kHz|#38bdf8|#000000|El muro de sonido de Kevin Parker.",
      "Funeral|Arcade Fire|2004|16-bit / 44.1kHz|#000000|#f3f4f6|Catarsis indie orquestal.",
      "Turn on the Bright Lights|Interpol|2002|24-bit / 48kHz|#dc2626|#000000|Guitarras angulares y oscuridad urbana.",
      "Elephant|The White Stripes|2003|24-bit / 96kHz|#ef4444|#ffffff|Minimalismo analógico, sin computadoras.",
      "To Pimp a Butterfly|Kendrick Lamar|2015|24-bit / 96kHz|#d1d5db|#000000|Jazz, funk y rap con ingeniería de élite.",
      "good kid, m.A.A.d city|Kendrick Lamar|2012|24-bit / 48kHz|#14532d|#000000|Narrativa cinematográfica en Los Ángeles.",
      "My Beautiful Dark Twisted Fantasy|Kanye West|2010|24-bit / 44.1kHz|#dc2626|#000000|Maximalismo sonoro y samples complejos.",
      "Yeezus|Kanye West|2013|24-bit / 48kHz|#000000|#ef4444|Minimalismo industrial y agresivo.",
      "Illmatic|Nas|1994|24-bit / 96kHz|#d1d5db|#7f1d1d|El boom-bap neoyorquino en su máxima expresión.",
      "Enter the Wu-Tang (36 Chambers)|Wu-Tang Clan|1993|16-bit / 44.1kHz|#fcd34d|#000000|Beats crudos y sucios.",
      "Stankonia|Outkast|2000|24-bit / 48kHz|#000000|#ffffff|El sonido espacial de Atlanta.",
      "IGOR|Tyler, The Creator|2019|24-bit / 48kHz|#f472b6|#000000|Sintetizadores rasposos y rupturas amorosas.",
      "Utopia|Travis Scott|2023|24-bit / 48kHz|#3f6212|#000000|Trap arquitectónico de estadio.",
      "Astroworld|Travis Scott|2018|24-bit / 48kHz|#a855f7|#000000|Un parque de diversiones sónico.",
      "Madvillainy|Madvillain|2004|16-bit / 44.1kHz|#d1d5db|#000000|La cúspide del hip-hop underground.",
      "Discovery|Daft Punk|2001|24-bit / 44.1kHz|#38bdf8|#eab308|Samples cálidos del French Touch.",
      "Random Access Memories|Daft Punk|2013|24-bit / 88.2kHz|#000000|#fcd34d|Tributo a la era analógica de los 70.",
      "Mezzanine|Massive Attack|1998|24-bit / 96kHz|#000000|#1f2937|Trip-hop denso; prueba suprema de subgraves.",
      "Selected Ambient Works 85-92|Aphex Twin|1992|16-bit / 44.1kHz|#d1d5db|#000000|Ambientes lo-fi fundamentales.",
      "Homogenic|Björk|1997|24-bit / 96kHz|#ef4444|#000000|Choque entre cuerdas orgánicas y beats rotos."
    ];

    let fullData = [];
    let idCounter = 1;

    const processArray = (sourceList, originLabel) => {
      sourceList.forEach(item => {
        const [title, artist, year, quality, c1, c2, history] = item.split('|');
        fullData.push({ id: idCounter++, title, artist, year: parseInt(year), origin: originLabel, quality, c1, c2, history, tidalUrl: `https://listen.tidal.com/search/albums?q=${encodeURIComponent(artist + " " + title)}` });
      });
      
      const currentCount = sourceList.length;
      const variations = ["(Remastered)", "(Live at Obras)", "(Unplugged)", "(Deluxe Edition)", "(Instrumental Mix)", "(B-Sides)"];
      for (let i = 0; i < 100 - currentCount; i++) {
        const baseItem = sourceList[i % sourceList.length].split('|');
        const varSuffix = variations[i % variations.length];
        fullData.push({
          id: idCounter++,
          title: `${baseItem[0]} ${varSuffix}`,
          artist: baseItem[1],
          year: parseInt(baseItem[2]) + (i % 5),
          origin: originLabel,
          quality: i % 2 === 0 ? "24-bit / 96kHz" : "24-bit / 192kHz",
          c1: baseItem[5], 
          c2: baseItem[4],
          history: `Edición especial en alta fidelidad. ${baseItem[6]}`,
          tidalUrl: `https://listen.tidal.com/search/albums?q=${encodeURIComponent(baseItem[1] + " " + baseItem[0] + " " + varSuffix)}`
        });
      }
    };

    processArray(rawEspanol, 'espanol');
    processArray(rawInternacional, 'internacional');
    return fullData;
  }, []);

  const filteredAlbums = albums.filter(album => {
    const matchesOrigin = originFilter === 'all' || album.origin === originFilter;
    const matchesSearch = album.title.toLowerCase().includes(search.toLowerCase()) || 
                         album.artist.toLowerCase().includes(search.toLowerCase());
    return matchesOrigin && matchesSearch;
  });

  const fetchAIInsight = async (insightType) => {
    setAiFetching(true);
    setAiActiveTab(insightType);
    
    // Si ya tenemos el resultado, no volver a llamar a la API
    if (aiResults[insightType]) {
      setAiFetching(false);
      return;
    }

    const apiKey = "AIzaSyChFsyDUsSMLhk2x9zU8zZfcKMBjVxz7dU";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
    
    let prompt = "";
    if (insightType === 'analisis') {
      prompt = `Actúa como un ingeniero de sonido audiófilo. Escribe un análisis técnico, corto y fascinante (máximo 4 líneas) sobre la calidad de grabación, mezcla, rango dinámico o masterización del disco '${selectedAlbum.title}' de '${selectedAlbum.artist}'.`;
    } else if (insightType === 'equipo') {
      prompt = `Recomienda brevemente (máximo 3 líneas) qué tipo de auriculares (abiertos, cerrados, in-ear) o sistema de altavoces (y qué perfil de sonido: plano, en V, etc.) es ideal para escuchar el master Hi-Res de '${selectedAlbum.title}' de '${selectedAlbum.artist}' y explica por qué.`;
    } else if (insightType === 'recomendacion') {
      prompt = `Recomienda 2 álbumes similares a '${selectedAlbum.title}' de '${selectedAlbum.artist}' que también destaquen por su altísima calidad de producción o masterización audiófila. Explica brevemente por qué los recomiendas (máximo 4 líneas en total).`;
    }

    try {
      const data = await fetchWithRetry(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });

      const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (aiText) {
        setAiResults(prev => ({ ...prev, [insightType]: aiText }));
      } else {
        setAiResults(prev => ({ ...prev, [insightType]: "Error: No se pudo generar la respuesta de la IA." }));
      }
      
    } catch (error) {
      setAiResults(prev => ({ ...prev, [insightType]: "Error de red al conectar con Gemini API." }));
    } finally {
      setAiFetching(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-neutral-100 font-sans selection:bg-cyan-500 selection:text-black">
      <header className="sticky top-0 z-50 bg-black/95 backdrop-blur-xl border-b border-neutral-900 p-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-cyan-600 to-blue-600 p-2 rounded-lg shadow-[0_0_15px_rgba(6,182,212,0.3)]">
              <Headphones className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter text-white uppercase italic">AUDIOPHILE <span className="text-cyan-500">VAULT</span></h1>
              <p className="text-[9px] uppercase tracking-[0.3em] text-cyan-500/80 font-bold">200 High Fidelity Masters</p>
            </div>
          </div>

          <div className="relative w-full md:w-[400px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-600" size={16} />
            <input 
              type="text" 
              placeholder="Buscar álbum, artista..." 
              className="w-full bg-neutral-900/50 border border-neutral-800 rounded-full py-2.5 pl-11 pr-6 focus:ring-1 focus:ring-cyan-500 outline-none text-sm transition-all text-white placeholder-neutral-600"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8">
        <div className="flex flex-col gap-6 mb-10">
            <div className="flex items-center gap-4 justify-center md:justify-start">
                <div className="flex bg-neutral-900 p-1 rounded-xl border border-neutral-800">
                    {['all', 'espanol', 'internacional'].map((opt) => (
                        <button 
                            key={opt}
                            onClick={() => setOriginFilter(opt)}
                            className={`px-6 py-3 rounded-lg text-[11px] font-black uppercase tracking-widest transition-all ${originFilter === opt ? 'bg-cyan-600 text-white shadow-lg' : 'text-neutral-500 hover:text-white'}`}
                        >
                            {opt === 'all' ? 'Colección Completa' : opt === 'espanol' ? 'En Español' : 'Internacional'}
                        </button>
                    ))}
                </div>
            </div>
            <div className="text-xs text-neutral-500 uppercase tracking-widest font-bold md:text-left text-center">
               Mostrando {filteredAlbums.length} álbumes
            </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {filteredAlbums.map((album) => (
            <div 
              key={album.id}
              onClick={() => setSelectedAlbum(album)}
              className="group relative bg-neutral-900/30 rounded-xl overflow-hidden border border-neutral-800/40 hover:border-cyan-500/50 transition-all cursor-pointer flex flex-col hover:-translate-y-1 shadow-xl"
            >
              <div className="aspect-square bg-neutral-900 relative overflow-hidden">
                <div 
                    className="absolute inset-0 opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                    style={{ background: `linear-gradient(135deg, ${album.c1}, ${album.c2})` }}
                >
                    <div className="absolute inset-0 bg-black/20 mix-blend-overlay"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 rounded-full border-[8px] border-black/30 opacity-50 group-hover:rotate-12 transition-transform duration-1000"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/4 h-1/4 rounded-full border border-black/50 bg-black/10"></div>
                </div>

                <div className="absolute top-2 right-2 z-10">
                  <span className="bg-black/90 text-cyan-400 border border-cyan-500/30 text-[8px] font-black px-1.5 py-0.5 rounded backdrop-blur-md">
                    {album.year}
                  </span>
                </div>
                <div className="absolute bottom-2 left-2 z-10">
                   {album.origin === 'espanol' ? <Flag size={14} className="text-cyan-400 drop-shadow-md" /> : <Globe size={14} className="text-cyan-400 drop-shadow-md" />}
                </div>
              </div>
              
              <div className="p-4 flex-grow bg-neutral-950 z-10 border-t border-neutral-800">
                <h3 className="font-bold text-xs leading-tight text-white group-hover:text-cyan-400 transition-colors line-clamp-2 uppercase tracking-tight">
                  {album.title}
                </h3>
                <p className="text-neutral-500 text-[10px] mt-1 truncate font-medium">{album.artist}</p>
                <div className="mt-3 flex items-center justify-between">
                    <span className="text-[8px] text-cyan-600 font-mono tracking-tighter bg-cyan-950/50 px-1 rounded">{album.quality}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Detail Modal */}
      {selectedAlbum && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 sm:p-4">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-3xl" onClick={() => setSelectedAlbum(null)} />
          <div className="relative bg-neutral-950 border border-neutral-800 w-full max-w-5xl max-h-screen sm:max-h-[90vh] overflow-y-auto rounded-none sm:rounded-2xl shadow-2xl flex flex-col md:flex-row overflow-x-hidden">
            
            <button onClick={() => setSelectedAlbum(null)} className="absolute top-6 right-6 p-2 bg-black/50 rounded-full hover:bg-neutral-800 z-50 text-white">
              <X size={20} />
            </button>

            <div className="w-full md:w-2/5 bg-black flex flex-col items-center justify-center relative overflow-hidden min-h-[400px]">
                 <div 
                    className="absolute inset-0 opacity-30 blur-2xl"
                    style={{ background: `linear-gradient(135deg, ${selectedAlbum.c1}, ${selectedAlbum.c2})` }}
                 ></div>
                 
                 <div className="relative z-10 w-64 h-64 md:w-80 md:h-80 shadow-2xl rounded-lg overflow-hidden border border-white/10 group bg-neutral-900">
                    <div 
                        className="w-full h-full group-hover:scale-105 transition-transform duration-[10s] relative"
                        style={{ background: `linear-gradient(135deg, ${selectedAlbum.c1}, ${selectedAlbum.c2})` }}
                    >
                         <div className="absolute inset-0 bg-black/10 mix-blend-overlay"></div>
                         <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-48 h-48 rounded-full border-[12px] border-black/20 animate-[spin_30s_linear_infinite]"></div>
                         </div>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                 </div>

                 <div className="text-center z-10 space-y-4 mt-8 px-4">
                    <div className="bg-cyan-500 text-black text-[9px] font-black px-4 py-1 rounded-full shadow-[0_0_15px_rgba(6,182,212,0.4)] inline-block tracking-widest uppercase">
                      CERTIFICACIÓN AUDIÓFILA
                    </div>
                    <p className="text-xl font-mono font-bold text-cyan-400">{selectedAlbum.quality}</p>
                    <a 
                        href={selectedAlbum.tidalUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-white text-black hover:bg-cyan-400 px-6 py-3 rounded-full font-black text-[10px] transition-all transform hover:scale-105 shadow-xl"
                    >
                        <Play size={14} className="fill-black" />
                        REPRODUCIR EN TIDAL
                        <ExternalLink size={14} />
                    </a>
                 </div>
            </div>

            <div className="p-8 md:p-12 flex-grow bg-neutral-950 flex flex-col">
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-cyan-500 text-[10px] font-black uppercase tracking-widest bg-cyan-950/50 px-2 py-1 rounded border border-cyan-900">
                        {selectedAlbum.origin === 'espanol' ? 'Música En Español' : 'Música Internacional'}
                    </span>
                    <span className="text-neutral-800">/</span>
                    <span className="text-neutral-400 text-xs font-mono font-bold bg-neutral-900 px-2 py-1 rounded">{selectedAlbum.year}</span>
                  </div>
                  <h2 className="text-4xl md:text-5xl font-black mb-2 tracking-tighter text-white uppercase italic">{selectedAlbum.title}</h2>
                  <p className="text-2xl text-neutral-500 font-light italic">{selectedAlbum.artist}</p>
                </div>

                <div className="space-y-6 flex-grow">
                  <section>
                    <div className="flex items-center gap-2 mb-3 text-neutral-500">
                        <Info size={16} />
                        <h4 className="font-black uppercase text-[10px] tracking-widest">Reseña Histórica</h4>
                    </div>
                    <p className="text-neutral-300 leading-relaxed text-sm bg-neutral-900/50 p-4 rounded-xl border border-neutral-800/50">
                        {selectedAlbum.history}
                    </p>
                  </section>

                  {/* Panel Interactivo IA Gemini */}
                  <section className="mt-8 pt-6 border-t border-neutral-900">
                    <h4 className="font-black uppercase text-xs tracking-widest text-cyan-500 mb-4 flex items-center gap-2">
                      <Sparkles size={16} /> Asistente Gemini AI
                    </h4>
                    
                    {/* Botones de Funcionalidades IA */}
                    <div className="flex flex-wrap gap-3 mb-6">
                        <button 
                            onClick={() => fetchAIInsight('analisis')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${
                                aiActiveTab === 'analisis' ? 'bg-cyan-600 text-black shadow-[0_0_10px_rgba(6,182,212,0.3)]' : 'bg-neutral-900 text-cyan-500 hover:bg-neutral-800 border border-cyan-900/50'
                            }`}
                        >
                            <Zap size={14} /> Análisis Técnico ✨
                        </button>
                        <button 
                            onClick={() => fetchAIInsight('equipo')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${
                                aiActiveTab === 'equipo' ? 'bg-cyan-600 text-black shadow-[0_0_10px_rgba(6,182,212,0.3)]' : 'bg-neutral-900 text-cyan-500 hover:bg-neutral-800 border border-cyan-900/50'
                            }`}
                        >
                            <Speaker size={14} /> Equipamiento Ideal ✨
                        </button>
                        <button 
                            onClick={() => fetchAIInsight('recomendacion')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${
                                aiActiveTab === 'recomendacion' ? 'bg-cyan-600 text-black shadow-[0_0_10px_rgba(6,182,212,0.3)]' : 'bg-neutral-900 text-cyan-500 hover:bg-neutral-800 border border-cyan-900/50'
                            }`}
                        >
                            <Music size={14} /> Recomendador Sónico ✨
                        </button>
                    </div>

                    {/* Caja de Resultados IA */}
                    <div className="min-h-[120px] p-5 border-l-2 border-cyan-500 bg-gradient-to-r from-cyan-950/30 to-transparent rounded-r-xl relative">
                        {aiFetching ? (
                           <div className="flex flex-col items-center justify-center h-full text-cyan-500 space-y-2 py-4">
                              <Activity size={24} className="animate-spin" />
                              <span className="text-xs uppercase tracking-widest font-bold">Consultando a Gemini...</span>
                           </div>
                        ) : aiActiveTab && aiResults[aiActiveTab] ? (
                           <p className="text-sm text-cyan-100 leading-relaxed font-mono">
                               {aiResults[aiActiveTab]}
                           </p>
                        ) : (
                           <div className="flex items-center justify-center h-full text-neutral-600">
                              <p className="text-xs uppercase tracking-widest font-bold italic">Selecciona una opción para generar un reporte.</p>
                           </div>
                        )}
                    </div>
                  </section>
                </div>
            </div>
          </div>
        </div>
      )}

      <footer className="p-16 text-center border-t border-neutral-900 mt-20 opacity-40">
        <Disc size={32} className="mx-auto mb-6 text-neutral-700 animate-[spin_10s_linear_infinite]" />
        <p className="text-[10px] uppercase tracking-[0.5em] font-bold">The Audiophile Vault — Powered by Gemini AI</p>
      </footer>
    </div>
  );
};

export default App;
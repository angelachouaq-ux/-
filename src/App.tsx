import React, { useState, useEffect } from 'react';
import { 
  Tv, 
  Camera, 
  Globe, 
  Settings, 
  Maximize2, 
  Minimize2, 
  ExternalLink, 
  Activity,
  Users,
  Eye,
  ChevronRight,
  ChevronLeft,
  X,
  Plus,
  Trash2,
  Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Types
interface Channel {
  id: number;
  name: string;
  url: string;
}

interface Camera {
  id: number;
  city: string;
  country: string;
  url: string;
}

interface NewsSite {
  id: number;
  name: string;
  url: string;
}

interface Country {
  id: number;
  name: string;
  flag_url: string;
  sites: NewsSite[];
}

interface Stats {
  total: number;
  today: number;
  online: number;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'monitor' | 'admin' | 'about' | 'privacy'>('monitor');
  const [channels, setChannels] = useState<Channel[]>([]);
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, today: 0, online: 0 });
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPass, setAdminPass] = useState('');
  
  // Monitoring State
  const [selectedChannels, setSelectedChannels] = useState<number[]>([0, 1, 2]);
  const [selectedCameras, setSelectedCameras] = useState<number[]>([0, 1, 2]);
  const [isBigMode, setIsBigMode] = useState(false);
  const [bigChannelIndex, setBigChannelIndex] = useState(0);

  const updateSlot = (type: 'channel' | 'camera', slotIndex: number, itemIndex: number) => {
    if (type === 'channel') {
      const newSelected = [...selectedChannels];
      newSelected[slotIndex] = itemIndex;
      setSelectedChannels(newSelected);
    } else {
      const newSelected = [...selectedCameras];
      newSelected[slotIndex] = itemIndex;
      setSelectedCameras(newSelected);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [chRes, camRes, countRes] = await Promise.all([
        fetch('/api/channels'),
        fetch('/api/cameras'),
        fetch('/api/countries')
      ]);
      setChannels(await chRes.json());
      setCameras(await camRes.json());
      setCountries(await countRes.json());
      fetchStats();
    } catch (e) {
      console.error("Failed to fetch data", e);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats');
      setStats(await res.json());
    } catch (e) {}
  };

  const [countrySearch, setCountrySearch] = useState('');

  const filteredCountries = countries.filter(c => 
    c.name.toLowerCase().includes(countrySearch.toLowerCase())
  );

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPass === 'admin123') { // Simple pass for demo
      setIsAdmin(true);
    } else {
      alert('كلمة مرور خاطئة');
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-emerald-500 font-sans selection:bg-emerald-500/30" dir="rtl">
      {/* Background Grid Effect */}
      <div className="fixed inset-0 pointer-events-none opacity-10 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:40px_40px]"></div>
      
      {/* Header */}
      <header className="relative z-10 border-b border-emerald-900/50 bg-black/80 backdrop-blur-md p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-emerald-500/10 border border-emerald-500/30 rounded flex items-center justify-center animate-pulse">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tighter text-emerald-400">غرفة مراقبة أخبار العالم</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] opacity-50">World News Monitoring Room v1.0</p>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-6">
          <button onClick={() => setActiveTab('monitor')} className={`nav-btn ${activeTab === 'monitor' ? 'active' : ''}`}>
            <Tv className="w-4 h-4" />
            <span>المراقبة</span>
          </button>
          <button onClick={() => setActiveTab('admin')} className={`nav-btn ${activeTab === 'admin' ? 'active' : ''}`}>
            <Settings className="w-4 h-4" />
            <span>لوحة التحكم</span>
          </button>
        </nav>

        <div className="flex items-center gap-4 text-xs">
          <div className="flex flex-col items-end">
            <span className="opacity-50">المستخدمين الآن</span>
            <span className="font-mono text-emerald-400">{stats.online}</span>
          </div>
          <div className="w-px h-8 bg-emerald-900/50"></div>
          <div className="flex flex-col items-end">
            <span className="opacity-50">زيارات اليوم</span>
            <span className="font-mono text-emerald-400">{stats.today}</span>
          </div>
        </div>
      </header>

      <main className="relative z-10 p-4 md:p-6 max-w-[1600px] mx-auto">
        {activeTab === 'monitor' && (
          <div className="space-y-12">
            {/* Section 1: Live Channels */}
            <section id="channels">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Tv className="w-6 h-6 text-emerald-400" />
                  <h2 className="text-2xl font-bold italic serif">البث المباشر للقنوات</h2>
                </div>
                <button 
                  onClick={() => setIsBigMode(!isBigMode)}
                  className="px-4 py-2 border border-emerald-500/30 rounded hover:bg-emerald-500/10 transition-colors flex items-center gap-2 text-sm"
                >
                  {isBigMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  {isBigMode ? 'عرض متعدد' : 'عرض مكبر'}
                </button>
              </div>

              <div className={`grid gap-4 ${isBigMode ? 'grid-cols-1 lg:grid-cols-4' : 'grid-cols-1 md:grid-cols-3'}`}>
                {isBigMode ? (
                  <>
                    {/* Main Large Channel */}
                    <div className="lg:col-span-3 relative aspect-video bg-black border border-emerald-500/20 rounded-lg overflow-hidden group shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                      <iframe 
                        id={`big-ch-${bigChannelIndex}`}
                        src={channels[bigChannelIndex]?.url} 
                        className="w-full h-full"
                        allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
                        allowFullScreen
                      ></iframe>
                      <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            const iframe = document.getElementById(`big-ch-${bigChannelIndex}`) as HTMLIFrameElement;
                            if (iframe) iframe.src = iframe.src;
                          }}
                          className="bg-black/80 p-2 rounded border border-emerald-500/30 hover:bg-emerald-500/20"
                        >
                          <Activity className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="absolute top-4 right-4 flex gap-2">
                        <div className="bg-black/80 px-3 py-1 rounded border border-emerald-500/30 text-[10px] flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
                          بث مباشر
                        </div>
                        <select 
                          value={bigChannelIndex}
                          onChange={(e) => setBigChannelIndex(parseInt(e.target.value))}
                          className="bg-black/80 px-3 py-1 rounded border border-emerald-500/30 text-xs focus:outline-none focus:border-emerald-500"
                        >
                          {channels.map((ch, idx) => (
                            <option key={ch.id} value={idx}>{ch.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="absolute bottom-4 right-4 bg-emerald-500/10 backdrop-blur-sm border border-emerald-500/20 px-4 py-2 rounded text-sm font-bold">
                        {channels[bigChannelIndex]?.name}
                      </div>
                    </div>

                    {/* Tactical Camera Grid in Big Mode */}
                    <div className="lg:col-span-1 flex flex-col gap-4">
                      <div className="flex items-center gap-2 mb-2 px-2">
                        <Camera className="w-4 h-4 text-emerald-400" />
                        <span className="text-xs font-bold uppercase tracking-widest opacity-70">المراقبة الجانبية</span>
                      </div>
                      <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
                        {selectedCameras.slice(0, 4).map((camIdx, slotIdx) => (
                          <div key={slotIdx} className="relative aspect-video bg-black/60 border border-emerald-900/50 rounded overflow-hidden group/cam shadow-lg">
                            {cameras[camIdx] ? (
                              <>
                                <iframe 
                                  id={`side-cam-${slotIdx}`}
                                  src={cameras[camIdx].url} 
                                  className="w-full h-full"
                                  allow="autoplay; encrypted-media; picture-in-picture"
                                  allowFullScreen
                                ></iframe>
                                <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                                <div className="absolute bottom-1 right-2 text-[8px] font-mono opacity-70 pointer-events-none">
                                  {cameras[camIdx].city}
                                </div>
                                <div className="absolute top-1 left-1 opacity-0 group-hover/cam:opacity-100 transition-opacity z-20">
                                  <button 
                                    onClick={() => {
                                      const iframe = document.getElementById(`side-cam-${slotIdx}`) as HTMLIFrameElement;
                                      if (iframe) iframe.src = iframe.src;
                                    }}
                                    className="bg-black/80 p-1 rounded border border-emerald-500/30"
                                  >
                                    <Activity className="w-2 h-2" />
                                  </button>
                                </div>
                                <div className="absolute top-1 right-1 opacity-0 group-hover/cam:opacity-100 transition-opacity z-20">
                                  <select 
                                    value={camIdx}
                                    onChange={(e) => updateSlot('camera', slotIdx, parseInt(e.target.value))}
                                    className="bg-black/90 px-1 py-0.5 rounded border border-emerald-500/30 text-[8px] focus:outline-none text-emerald-500"
                                  >
                                    {cameras.map((cam, idx) => (
                                      <option key={cam.id} value={idx}>{cam.city}</option>
                                    ))}
                                  </select>
                                </div>
                              </>
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[8px] opacity-20">NO SIGNAL</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  selectedChannels.map((chIdx, slotIdx) => (
                    <div key={slotIdx} className="relative aspect-video bg-black border border-emerald-500/20 rounded-lg overflow-hidden group">
                      {channels[chIdx] ? (
                        <>
                          <iframe 
                            src={channels[chIdx].url} 
                            className="w-full h-full"
                            allow="autoplay; encrypted-media; picture-in-picture"
                            allowFullScreen
                          ></iframe>
                          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <select 
                              value={chIdx}
                              onChange={(e) => updateSlot('channel', slotIdx, parseInt(e.target.value))}
                              className="bg-black/90 px-2 py-1 rounded border border-emerald-500/30 text-[10px] focus:outline-none focus:border-emerald-500"
                            >
                              {channels.map((ch, idx) => (
                                <option key={ch.id} value={idx}>{ch.name}</option>
                              ))}
                            </select>
                          </div>
                          <div className="absolute bottom-2 right-2 bg-black/60 px-2 py-0.5 rounded text-[10px] pointer-events-none border border-emerald-900/50">
                            {channels[chIdx].name}
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs opacity-30">
                          شاشة فارغة - اختر قناة
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Section 2: World Cameras */}
            <section id="cameras">
              <div className="flex items-center gap-3 mb-6">
                <Camera className="w-6 h-6 text-emerald-400" />
                <h2 className="text-2xl font-bold italic serif">كاميرات مراقبة العالم</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {selectedCameras.map((camIdx, slotIdx) => (
                  <div key={slotIdx} className="bg-black/40 border border-emerald-900/50 rounded-lg overflow-hidden group">
                    <div className="aspect-video relative">
                      {cameras[camIdx] ? (
                        <>
                          <iframe 
                            src={cameras[camIdx].url} 
                            className="w-full h-full"
                            allow="autoplay; encrypted-media; picture-in-picture"
                            allowFullScreen
                          ></iframe>
                          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <select 
                              value={camIdx}
                              onChange={(e) => updateSlot('camera', slotIdx, parseInt(e.target.value))}
                              className="bg-black/90 px-2 py-1 rounded border border-emerald-500/30 text-[10px] focus:outline-none focus:border-emerald-500"
                            >
                              {cameras.map((cam, idx) => (
                                <option key={cam.id} value={idx}>{cam.city} - {cam.country}</option>
                              ))}
                            </select>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs opacity-30">
                          شاشة فارغة - اختر كاميرا
                        </div>
                      )}
                    </div>
                    <div className="p-3 flex items-center justify-between bg-emerald-900/10">
                      <div>
                        <p className="text-xs opacity-50">{cameras[camIdx]?.country || '---'}</p>
                        <p className="font-bold text-sm">{cameras[camIdx]?.city || '---'}</p>
                      </div>
                      <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 3: News Sites */}
            <section id="sites">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <Globe className="w-6 h-6 text-emerald-400" />
                  <h2 className="text-2xl font-bold italic serif">المواقع الإخبارية حسب الدولة</h2>
                </div>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="بحث عن دولة..." 
                    value={countrySearch}
                    onChange={(e) => setCountrySearch(e.target.value)}
                    className="bg-black/40 border border-emerald-900/50 rounded-full px-10 py-2 text-sm focus:outline-none focus:border-emerald-500 w-full md:w-64"
                  />
                  <Globe className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 opacity-30" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredCountries.map((country) => (
                  <div key={country.id} className="bg-emerald-900/5 border border-emerald-900/50 rounded-xl p-5 hover:border-emerald-500/30 transition-all group">
                    <div className="flex items-center gap-3 mb-4">
                      <img src={country.flag_url} alt={country.name} className="w-8 h-6 object-cover rounded shadow-sm" referrerPolicy="no-referrer" />
                      <h3 className="font-bold text-lg">{country.name}</h3>
                    </div>
                    <ul className="space-y-2">
                      {country.sites.map((site) => (
                        <li key={site.id}>
                          <a 
                            href={site.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center justify-between text-sm opacity-70 hover:opacity-100 hover:text-emerald-400 transition-all group/link"
                          >
                            <span>{site.name}</span>
                            <ExternalLink className="w-3 h-3 opacity-0 group-hover/link:opacity-100" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'admin' && (
          <div className="max-w-4xl mx-auto">
            {!isAdmin ? (
              <div className="bg-emerald-900/10 border border-emerald-900/50 rounded-2xl p-8 text-center">
                <Lock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <h2 className="text-2xl font-bold mb-6">تسجيل دخول المشرف</h2>
                <form onSubmit={handleAdminLogin} className="flex flex-col gap-4 max-w-xs mx-auto">
                  <input 
                    type="password" 
                    placeholder="كلمة المرور" 
                    className="bg-black border border-emerald-900/50 rounded px-4 py-2 focus:outline-none focus:border-emerald-500"
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                  />
                  <button type="submit" className="bg-emerald-500 text-black font-bold py-2 rounded hover:bg-emerald-400 transition-colors">
                    دخول
                  </button>
                </form>
              </div>
            ) : (
              <AdminPanel 
                channels={channels} 
                cameras={cameras} 
                countries={countries} 
                stats={stats}
                refresh={fetchData} 
              />
            )}
          </div>
        )}

        {activeTab === 'privacy' && <StaticPage title="سياسة الخصوصية" content="هذه هي سياسة الخصوصية الخاصة بتطبيق غرفة مراقبة أخبار العالم..." />}
      </main>

      {/* Footer */}
      <footer className="relative z-10 mt-20 border-t border-emerald-900/50 bg-black/80 p-8">
        <div className="max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div>
            <h4 className="font-bold mb-4">عن المنصة</h4>
            <p className="opacity-50 leading-relaxed">
              منصة متطورة لمتابعة الأحداث العالمية لحظة بلحظة من خلال دمج البث المباشر والمواقع الإخبارية في واجهة واحدة.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4">روابط سريعة</h4>
            <ul className="space-y-2 opacity-50">
              <li><button onClick={() => setActiveTab('privacy')}>سياسة الخصوصية</button></li>
              <li><button onClick={() => setActiveTab('monitor')}>شروط الاستخدام</button></li>
              <li><button onClick={() => setActiveTab('monitor')}>اتصل بنا</button></li>
            </ul>
          </div>
          <div className="text-left">
            <p className="opacity-30">© 2026 World News Monitoring Room</p>
            <p className="opacity-30">جميع الحقوق محفوظة</p>
          </div>
        </div>
      </footer>

      <style>{`
        .nav-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          font-weight: 500;
          opacity: 0.6;
          transition: all 0.2s;
        }
        .nav-btn:hover {
          opacity: 1;
          color: #34d399;
        }
        .nav-btn.active {
          opacity: 1;
          color: #34d399;
          position: relative;
        }
        .nav-btn.active::after {
          content: '';
          position: absolute;
          bottom: -1.5rem;
          left: 0;
          right: 0;
          height: 2px;
          background: #34d399;
          box-shadow: 0 0 10px #34d399;
        }
      `}</style>
    </div>
  );
}

function AdminPanel({ channels, cameras, countries, stats, refresh }: { 
  channels: Channel[], 
  cameras: Camera[], 
  countries: Country[], 
  stats: Stats,
  refresh: () => void 
}) {
  const [newChannel, setNewChannel] = useState({ name: '', url: '' });
  const [newCamera, setNewCamera] = useState({ city: '', country: '', url: '' });

  const addChannel = async () => {
    if (!newChannel.name || !newChannel.url) return;
    await fetch('/api/channels', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newChannel)
    });
    setNewChannel({ name: '', url: '' });
    refresh();
  };

  const deleteChannel = async (id: number) => {
    await fetch(`/api/channels/${id}`, { method: 'DELETE' });
    refresh();
  };

  const addCamera = async () => {
    if (!newCamera.city || !newCamera.country || !newCamera.url) return;
    await fetch('/api/cameras', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCamera)
    });
    setNewCamera({ city: '', country: '', url: '' });
    refresh();
  };

  const deleteCamera = async (id: number) => {
    await fetch(`/api/cameras/${id}`, { method: 'DELETE' });
    refresh();
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="إجمالي الزيارات" value={stats.total} icon={<Eye />} />
        <StatCard label="زيارات اليوم" value={stats.today} icon={<Activity />} />
        <StatCard label="متصل الآن" value={stats.online} icon={<Users />} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Channels Management */}
        <div className="space-y-6">
          <div className="bg-emerald-900/10 border border-emerald-900/50 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5" /> إضافة قناة جديدة
            </h3>
            <div className="flex flex-col gap-3">
              <input 
                placeholder="اسم القناة" 
                className="bg-black border border-emerald-900/50 rounded px-3 py-2 text-sm"
                value={newChannel.name}
                onChange={e => setNewChannel({...newChannel, name: e.target.value})}
              />
              <input 
                placeholder="رابط Embed" 
                className="bg-black border border-emerald-900/50 rounded px-3 py-2 text-sm"
                value={newChannel.url}
                onChange={e => setNewChannel({...newChannel, url: e.target.value})}
              />
              <button onClick={addChannel} className="bg-emerald-500 text-black py-2 rounded font-bold text-sm">إضافة قناة</button>
            </div>
          </div>

          <div className="bg-emerald-900/10 border border-emerald-900/50 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">إدارة القنوات</h3>
            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {channels.map(ch => (
                <div key={ch.id} className="flex items-center justify-between p-3 bg-black/40 rounded border border-emerald-900/30">
                  <span className="text-sm">{ch.name}</span>
                  <button onClick={() => deleteChannel(ch.id)} className="text-red-500 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cameras Management */}
        <div className="space-y-6">
          <div className="bg-emerald-900/10 border border-emerald-900/50 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5" /> إضافة كاميرا جديدة
            </h3>
            <div className="flex flex-col gap-3">
              <div className="flex gap-2">
                <input 
                  placeholder="المدينة" 
                  className="flex-1 bg-black border border-emerald-900/50 rounded px-3 py-2 text-sm"
                  value={newCamera.city}
                  onChange={e => setNewCamera({...newCamera, city: e.target.value})}
                />
                <input 
                  placeholder="الدولة" 
                  className="flex-1 bg-black border border-emerald-900/50 rounded px-3 py-2 text-sm"
                  value={newCamera.country}
                  onChange={e => setNewCamera({...newCamera, country: e.target.value})}
                />
              </div>
              <input 
                placeholder="رابط Embed" 
                className="bg-black border border-emerald-900/50 rounded px-3 py-2 text-sm"
                value={newCamera.url}
                onChange={e => setNewCamera({...newCamera, url: e.target.value})}
              />
              <button onClick={addCamera} className="bg-emerald-500 text-black py-2 rounded font-bold text-sm">إضافة كاميرا</button>
            </div>
          </div>

          <div className="bg-emerald-900/10 border border-emerald-900/50 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">إدارة الكاميرات</h3>
            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {cameras.map(cam => (
                <div key={cam.id} className="flex items-center justify-between p-3 bg-black/40 rounded border border-emerald-900/30">
                  <div className="text-sm">
                    <span className="font-bold">{cam.city}</span>
                    <span className="opacity-50 mx-2">|</span>
                    <span className="opacity-50">{cam.country}</span>
                  </div>
                  <button onClick={() => deleteCamera(cam.id)} className="text-red-500 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string, value: number, icon: React.ReactNode }) {
  return (
    <div className="bg-emerald-900/10 border border-emerald-900/50 p-6 rounded-xl text-center">
      <div className="flex justify-center mb-2 opacity-50">{icon}</div>
      <p className="text-xs opacity-50 mb-1">{label}</p>
      <p className="text-3xl font-mono font-bold">{value}</p>
    </div>
  );
}

function StaticPage({ title, content }: { title: string, content: string }) {
  return (
    <div className="max-w-2xl mx-auto bg-emerald-900/5 border border-emerald-900/50 p-10 rounded-3xl">
      <h2 className="text-3xl font-bold mb-6">{title}</h2>
      <div className="opacity-70 leading-loose text-lg">
        {content}
      </div>
    </div>
  );
}

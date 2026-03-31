import React, { useState, useRef, useEffect } from 'react';

// --- IndexedDB Utility ---
const dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
  const req = indexedDB.open('RetroCropDB', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('store');
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
async function idbGet(key: string): Promise<any> {
  const db = await dbPromise;
  return new Promise((resolve, reject) => {
    const tx = db.transaction('store', 'readonly');
    const req = tx.objectStore('store').get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function idbSet(key: string, val: any): Promise<void> {
  const db = await dbPromise;
  return new Promise((resolve, reject) => {
    const tx = db.transaction('store', 'readwrite');
    const req = tx.objectStore('store').put(val, key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

// --- Types ---
interface CropArea {
  id: string;
  imageId: string;
  x: number; // 0 to 1
  y: number; // 0 to 1
  width: number; // 0 to 1
  height: number; // 0 to 1
  name: string;
  targetWidth?: number;
  targetHeight?: number;
}

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  naturalWidth: number;
  naturalHeight: number;
}

type InteractionState = {
  type: 'none' | 'draw' | 'drag' | 'resize';
  imageId: string | null;
  cropId: string | null;
  startX: number;
  startY: number;
  initialCrop: Partial<CropArea> | null;
};

// --- Components ---

function NavBar({ page, setPage }: { page: string, setPage: (p: string) => void }) {
  return (
    <nav className="win95-outset p-2 mt-2 md:mt-4 mb-2 flex flex-wrap gap-2 bg-[#c0c0c0] text-lg md:text-xl items-center justify-center">
      <div className="mr-2 md:mr-4 font-bold text-[#000080] tracking-widest text-center w-full md:w-auto mb-2 md:mb-0">RETRO_CROP.EXE</div>
      <button className={`win95-button px-2 md:px-4 py-1 ${page === 'home' ? 'win95-inset font-bold' : ''}`} onClick={() => setPage('home')}>Home</button>
      <button className={`win95-button px-2 md:px-4 py-1 ${page === 'about' ? 'win95-inset font-bold' : ''}`} onClick={() => setPage('about')}>About</button>
      <button className={`win95-button px-2 md:px-4 py-1 ${page === 'guestbook' ? 'win95-inset font-bold' : ''}`} onClick={() => setPage('guestbook')}>Guestbook</button>
      <button className={`win95-button px-2 md:px-4 py-1 ${page === 'contact' ? 'win95-inset font-bold' : ''}`} onClick={() => setPage('contact')}>Contact</button>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="bg-black text-[#00ff00] p-2 md:p-4 text-center text-sm md:text-lg border-t-4 border-gray-600 mt-2 md:mt-4 retro-font">
      <p>&copy; 1998-2026 RetroCrop Industries. All rights reserved.</p>
      <p className="mt-1 md:mt-2 flex flex-wrap justify-center gap-2">
        <span className="web10-link text-[#00ffff] cursor-pointer">Sitemap</span> | 
        <span className="web10-link text-[#00ffff] cursor-pointer">Webring</span> | 
        <span>Best viewed in 800x600 resolution.</span>
      </p>
    </footer>
  );
}

function About() {
  return (
    <div className="win95-outset p-2 md:p-4 bg-[#c0c0c0] max-w-2xl mx-auto w-full text-lg md:text-xl flex-1 overflow-y-auto win95-scroll">
      <div className="win95-titlebar px-2 py-1 mb-4 text-xl md:text-2xl flex items-center gap-2">
        <span>ℹ️</span> About RetroCrop 95
      </div>
      <div className="win95-inset bg-white p-4 md:p-6 flex flex-col gap-4 md:gap-6 items-center text-center">
        <h1 className="text-2xl md:text-4xl font-bold text-[#000080] underline">Welcome to my Homepage!</h1>
        <p className="text-lg md:text-2xl">RetroCrop 95 is a state-of-the-art image slicing utility designed for the modern webmaster.</p>
        <div className="bg-[#ffffcc] border-2 border-black p-2 md:p-4 text-left w-full text-sm md:text-lg">
          <p className="font-bold mb-2">Features include:</p>
          <ul className="list-disc pl-6 md:pl-8 flex flex-col gap-1">
            <li>Responsive percentage-based cropping</li>
            <li>Manual pixel-perfect selection creation</li>
            <li>Duplicate existing slices easily</li>
            <li>Batch export to ZIP archive</li>
            <li>Authentic Windows 95 interface</li>
          </ul>
        </div>
        <div className="mt-4 animate-pulse">
          <div className="border-4 border-dashed border-red-600 p-2 text-red-600 font-bold text-lg md:text-2xl bg-yellow-200">
            🚧 UNDER CONSTRUCTION 🚧
          </div>
        </div>
      </div>
    </div>
  );
}

function Contact() {
  return (
    <div className="win95-outset p-2 md:p-4 bg-[#c0c0c0] max-w-2xl mx-auto w-full text-lg md:text-xl flex-1 text-center overflow-y-auto win95-scroll">
      <div className="win95-titlebar px-2 py-1 mb-4 text-xl md:text-2xl flex items-center gap-2">
        <span>📧</span> Contact Webmaster
      </div>
      <div className="win95-inset bg-white p-4 md:p-8 flex flex-col gap-4 items-center justify-center min-h-[16rem]">
        <p className="text-lg md:text-2xl">Send me an electronic mail at:</p>
        <a href="mailto:webmaster@retrocrop.net" className="web10-link text-xl md:text-3xl font-bold break-all">webmaster@retrocrop.net</a>
        <p className="mt-4 md:mt-8 text-gray-500 text-sm md:text-lg">Please allow 3-5 business days for a response via dial-up.</p>
      </div>
    </div>
  );
}

function Guestbook() {
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('retrocrop_guestbook');
    if (saved) {
      try { return JSON.parse(saved); } catch(e) {}
    }
    return [
      { name: 'CoolHacker99', text: 'First! Awesome site dude. Keep it up!', date: '1999-04-01' },
      { name: 'Webmaster', text: 'Thanks for visiting my homepage.', date: '1999-04-02' }
    ];
  });
  const [name, setName] = useState('');
  const [text, setText] = useState('');

  useEffect(() => {
    localStorage.setItem('retrocrop_guestbook', JSON.stringify(messages));
  }, [messages]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if(!name || !text) return;
    setMessages([{ name, text, date: new Date().toLocaleDateString() }, ...messages]);
    setName(''); setText('');
  };

  return (
    <div className="win95-outset p-2 md:p-4 bg-[#c0c0c0] max-w-2xl mx-auto w-full text-lg md:text-xl flex-1 flex flex-col min-h-0">
      <div className="win95-titlebar px-2 py-1 mb-2 md:mb-4 text-xl md:text-2xl flex items-center gap-2 shrink-0">
        <span>📖</span> Sign My Guestbook
      </div>
      <form onSubmit={submit} className="flex flex-col gap-2 md:gap-4 mb-4 win95-outset p-2 md:p-4 bg-[#e0e0e0] shrink-0">
        <label className="flex flex-col gap-1">
          <span className="font-bold text-sm md:text-lg">Name / Handle:</span>
          <input className="win95-inset px-2 py-1 w-full bg-white text-sm md:text-lg" value={name} onChange={e=>setName(e.target.value)} maxLength={30} required />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-bold text-sm md:text-lg">Message:</span>
          <textarea className="win95-inset px-2 py-1 w-full h-16 md:h-24 bg-white resize-none text-sm md:text-lg" value={text} onChange={e=>setText(e.target.value)} required />
        </label>
        <button type="submit" className="win95-button py-1 md:py-2 font-bold text-lg md:text-xl text-[#000080]">Sign It!</button>
      </form>
      <div className="win95-inset bg-white p-2 flex-1 overflow-y-auto win95-scroll">
        <div className="flex flex-col gap-4">
          {messages.map((m, i) => (
            <div key={i} className="border-b-2 border-dashed border-gray-400 pb-2">
              <div className="font-bold text-[#000080] text-lg md:text-2xl break-words">{m.name} <span className="text-gray-500 text-sm md:text-lg font-normal">({m.date})</span></div>
              <div className="text-base md:text-xl mt-1 break-words">{m.text}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CropTool() {
  const [isRestoring, setIsRestoring] = useState(true);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [crops, setCrops] = useState<CropArea[]>([]);
  
  // Global settings
  const [globalWidth, setGlobalWidth] = useState<number | undefined>(undefined);
  const [globalHeight, setGlobalHeight] = useState<number | undefined>(undefined);
  
  // Manual crop creation settings
  const [manualCropW, setManualCropW] = useState<number>(100);
  const [manualCropH, setManualCropH] = useState<number>(100);
  const [lastActiveImageId, setLastActiveImageId] = useState<string | null>(null);

  const [interaction, setInteraction] = useState<InteractionState>({
    type: 'none', imageId: null, cropId: null, startX: 0, startY: 0, initialCrop: null
  });
  const [currentDrawCrop, setCurrentDrawCrop] = useState<Partial<CropArea> | null>(null);

  const containerRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const imageRefs = useRef<Map<string, HTMLImageElement>>(new Map());

  // Load JSZip dynamically
  useEffect(() => {
    if (!(window as any).JSZip) {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  // Load Workspace State
  useEffect(() => {
    async function loadState() {
      try {
        const savedState = await idbGet('workspace');
        if (savedState) {
          const restoredImages = savedState.images.map((img: any) => ({
            ...img,
            previewUrl: URL.createObjectURL(img.file)
          }));
          setImages(restoredImages);
          setCrops(savedState.crops || []);
          setGlobalWidth(savedState.globalWidth);
          setGlobalHeight(savedState.globalHeight);
          setManualCropW(savedState.manualCropW || 100);
          setManualCropH(savedState.manualCropH || 100);
          setLastActiveImageId(savedState.lastActiveImageId);
        }
      } catch (e) {
        console.error("Failed to restore workspace", e);
      } finally {
        setIsRestoring(false);
      }
    }
    loadState();
  }, []);

  // Save Workspace State
  useEffect(() => {
    if (isRestoring) return;
    const stateToSave = {
      images: images.map(img => ({
        id: img.id,
        file: img.file,
        name: img.name,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight
      })),
      crops,
      globalWidth,
      globalHeight,
      manualCropW,
      manualCropH,
      lastActiveImageId
    };
    idbSet('workspace', stateToSave).catch(e => console.error("Failed to save workspace", e));
  }, [images, crops, globalWidth, globalHeight, manualCropW, manualCropH, lastActiveImageId, isRestoring]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const newImages = Array.from(event.target.files).map(file => {
        const previewUrl = URL.createObjectURL(file);
        return new Promise<ImageItem>((resolve) => {
          const img = new Image();
          img.onload = () => {
            const newId = Math.random().toString(36).substr(2, 9);
            resolve({
              id: newId,
              file,
              previewUrl,
              name: file.name,
              naturalWidth: img.naturalWidth,
              naturalHeight: img.naturalHeight
            });
          };
          img.src = previewUrl;
        });
      });
      Promise.all(newImages).then(loadedImages => {
        setImages(prev => {
          const updated = [...prev, ...loadedImages];
          if (updated.length > 0 && !lastActiveImageId) {
            setLastActiveImageId(updated[0].id);
          }
          return updated;
        });
      });
    }
  };

  const clearAll = () => {
    if (window.confirm('Are you sure you want to clear all images and slices?')) {
      images.forEach(img => URL.revokeObjectURL(img.previewUrl));
      setImages([]);
      setCrops([]);
      setLastActiveImageId(null);
    }
  };

  // --- Mouse Interaction Logic ---
  const handleMouseDown = (e: React.MouseEvent, imageId: string) => {
    if (interaction.type !== 'none') return;
    setLastActiveImageId(imageId);
    const container = containerRefs.current.get(imageId);
    if (!container) return;
    
    const rect = container.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    setInteraction({ type: 'draw', imageId, cropId: null, startX: px, startY: py, initialCrop: null });
    setCurrentDrawCrop({ x: px, y: py, width: 0, height: 0 });
  };

  const handleCropMouseDown = (e: React.MouseEvent, crop: CropArea, action: 'drag' | 'resize') => {
    e.stopPropagation();
    setLastActiveImageId(crop.imageId);
    const container = containerRefs.current.get(crop.imageId);
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    setInteraction({ type: action, imageId: crop.imageId, cropId: crop.id, startX: px, startY: py, initialCrop: { ...crop } });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (interaction.type === 'none' || !interaction.imageId) return;
      const container = containerRefs.current.get(interaction.imageId);
      if (!container) return;
      
      const rect = container.getBoundingClientRect();
      let px = (e.clientX - rect.left) / rect.width;
      let py = (e.clientY - rect.top) / rect.height;
      
      px = Math.max(0, Math.min(1, px));
      py = Math.max(0, Math.min(1, py));

      if (interaction.type === 'draw') {
        const x = Math.min(interaction.startX, px);
        const y = Math.min(interaction.startY, py);
        const width = Math.abs(px - interaction.startX);
        const height = Math.abs(py - interaction.startY);
        setCurrentDrawCrop({ x, y, width, height });
      } else if (interaction.type === 'drag' && interaction.initialCrop) {
        const dx = px - interaction.startX;
        const dy = py - interaction.startY;
        let newX = (interaction.initialCrop.x || 0) + dx;
        let newY = (interaction.initialCrop.y || 0) + dy;
        
        newX = Math.max(0, Math.min(1 - (interaction.initialCrop.width || 0), newX));
        newY = Math.max(0, Math.min(1 - (interaction.initialCrop.height || 0), newY));
        
        setCrops(prev => prev.map(c => c.id === interaction.cropId ? { ...c, x: newX, y: newY } : c));
      } else if (interaction.type === 'resize' && interaction.initialCrop) {
        const dx = px - interaction.startX;
        const dy = py - interaction.startY;
        let newW = (interaction.initialCrop.width || 0) + dx;
        let newH = (interaction.initialCrop.height || 0) + dy;
        
        newW = Math.max(0.01, Math.min(1 - (interaction.initialCrop.x || 0), newW));
        newH = Math.max(0.01, Math.min(1 - (interaction.initialCrop.y || 0), newH));
        
        setCrops(prev => prev.map(c => c.id === interaction.cropId ? { ...c, width: newW, height: newH } : c));
      }
    };

    const handleMouseUp = () => {
      if (interaction.type === 'draw' && interaction.imageId && currentDrawCrop && currentDrawCrop.width! > 0.01 && currentDrawCrop.height! > 0.01) {
        const newCrop: CropArea = {
          id: Math.random().toString(36).substr(2, 9),
          imageId: interaction.imageId,
          x: currentDrawCrop.x as number,
          y: currentDrawCrop.y as number,
          width: currentDrawCrop.width as number,
          height: currentDrawCrop.height as number,
          name: `slice_${crops.length + 1}`,
          targetWidth: globalWidth,
          targetHeight: globalHeight,
        };
        setCrops(prev => [...prev, newCrop]);
      }
      setInteraction({ type: 'none', imageId: null, cropId: null, startX: 0, startY: 0, initialCrop: null });
      setCurrentDrawCrop(null);
    };

    if (interaction.type !== 'none') {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [interaction, currentDrawCrop, crops.length, globalWidth, globalHeight]);

  // --- Feature: Duplicate Crop ---
  const duplicateCrop = (crop: CropArea) => {
    const newCrop: CropArea = {
      ...crop,
      id: Math.random().toString(36).substr(2, 9),
      name: `${crop.name}_copy`,
      // Offset slightly so it's visible, but keep within bounds
      x: Math.min(crop.x + 0.05, 1 - crop.width),
      y: Math.min(crop.y + 0.05, 1 - crop.height)
    };
    setCrops(prev => [...prev, newCrop]);
  };

  // --- Feature: Manual Insert Crop ---
  const insertManualCrop = () => {
    const targetImageId = lastActiveImageId || (images.length > 0 ? images[0].id : null);
    if (!targetImageId) return alert("Please open an image first.");
    
    const img = images.find(i => i.id === targetImageId);
    if (!img) return;

    // Convert pixel dimensions to percentages based on the target image
    const widthPct = Math.min(Math.max(1, manualCropW) / img.naturalWidth, 1);
    const heightPct = Math.min(Math.max(1, manualCropH) / img.naturalHeight, 1);

    const newCrop: CropArea = {
      id: Math.random().toString(36).substr(2, 9),
      imageId: targetImageId,
      x: 0, // Insert at top-left
      y: 0,
      width: widthPct,
      height: heightPct,
      name: `slice_${crops.length + 1}`,
      targetWidth: globalWidth,
      targetHeight: globalHeight,
    };
    setCrops(prev => [...prev, newCrop]);
  };

  // --- Feature: Update Original Crop Size via Pixels ---
  const updateOriginalSize = (cropId: string, imageId: string, newWpx?: number, newHpx?: number) => {
    const img = images.find(i => i.id === imageId);
    if (!img) return;

    setCrops(prev => prev.map(c => {
      if (c.id !== cropId) return c;
      const updatedCrop = { ...c };
      
      if (newWpx !== undefined && !isNaN(newWpx)) {
        // Ensure the new width doesn't push the crop outside the image right edge
        const maxWpx = img.naturalWidth * (1 - c.x);
        const safeWpx = Math.min(Math.max(1, newWpx), maxWpx);
        updatedCrop.width = safeWpx / img.naturalWidth;
      }
      
      if (newHpx !== undefined && !isNaN(newHpx)) {
        // Ensure the new height doesn't push the crop outside the image bottom edge
        const maxHpx = img.naturalHeight * (1 - c.y);
        const safeHpx = Math.min(Math.max(1, newHpx), maxHpx);
        updatedCrop.height = safeHpx / img.naturalHeight;
      }
      
      return updatedCrop;
    }));
  };

  // --- Export Logic ---
  const extractCrop = async (crop: CropArea, imageItem: ImageItem): Promise<Blob | null> => {
    const img = imageRefs.current.get(imageItem.id);
    if (!img) return null;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const sourceX = crop.x * imageItem.naturalWidth;
    const sourceY = crop.y * imageItem.naturalHeight;
    const sourceW = crop.width * imageItem.naturalWidth;
    const sourceH = crop.height * imageItem.naturalHeight;

    canvas.width = crop.targetWidth || sourceW;
    canvas.height = crop.targetHeight || sourceH;

    ctx.drawImage(img, sourceX, sourceY, sourceW, sourceH, 0, 0, canvas.width, canvas.height);

    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    });
  };

  const downloadCrop = async (crop: CropArea) => {
    const imageItem = images.find(img => img.id === crop.imageId);
    if (!imageItem) return;

    const blob = await extractCrop(crop, imageItem);
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${crop.name}.png`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const downloadAllZip = async () => {
    if (crops.length === 0) return alert("No slices to export!");
    const JSZip = (window as any).JSZip;
    if (!JSZip) return alert("ZIP library is still loading. Please try again in a moment.");

    const zip = new JSZip();
    
    for (const crop of crops) {
      const imageItem = images.find(img => img.id === crop.imageId);
      if (imageItem) {
        const blob = await extractCrop(crop, imageItem);
        if (blob) {
          zip.file(`${crop.name}.png`, blob);
        }
      }
    }

    zip.generateAsync({ type: 'blob' }).then((content: Blob) => {
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'retrocrop_export.zip';
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  const applyGlobalSize = () => {
    setCrops(prev => prev.map(c => ({ ...c, targetWidth: globalWidth, targetHeight: globalHeight })));
  };

  if (isRestoring) {
    return (
      <div className="flex-1 flex items-center justify-center text-white text-2xl font-bold win95-font">
        <div className="win95-outset p-8 bg-[#c0c0c0] text-black shadow-lg border-2 border-black flex flex-col items-center gap-4">
          <span className="text-4xl animate-spin">⏳</span>
          <span>Loading Workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col md:flex-row gap-2 md:gap-4 win95-font">
      
      {/* Left Column: Workspace */}
      <div className="win95-outset flex-1 flex flex-col min-w-0 shadow-lg min-h-[60vh] md:min-h-0 md:h-[calc(100vh-160px)]">
        <div className="win95-titlebar px-2 py-1 flex justify-between items-center text-sm md:text-base">
          <span>Workspace</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 bg-gray-300 border border-white border-b-gray-600 border-r-gray-600"></div>
            <div className="w-3 h-3 bg-gray-300 border border-white border-b-gray-600 border-r-gray-600"></div>
            <div className="w-3 h-3 bg-gray-300 border border-white border-b-gray-600 border-r-gray-600 flex items-center justify-center text-[8px] font-bold text-black">X</div>
          </div>
        </div>
        
        <div className="p-1 md:p-2 bg-[#c0c0c0] flex flex-wrap gap-2 border-b-2 border-gray-500">
          <label className="win95-button px-2 md:px-4 py-1 flex items-center gap-2 text-sm md:text-base flex-1 md:flex-none justify-center">
            <span>📁</span> Open Images...
            <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
          </label>
          <button onClick={clearAll} disabled={images.length === 0} className="win95-button px-2 md:px-4 py-1 flex items-center gap-2 text-sm md:text-base flex-1 md:flex-none justify-center">
            <span>🗑️</span> Clear All
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden win95-scroll p-2 md:p-4 bg-[#808080] win95-inset">
          {images.length === 0 ? (
            <div className="h-full flex items-center justify-center text-white text-center text-sm md:text-lg font-bold p-4">
              No images loaded. Click "Open Images..." to begin.
            </div>
          ) : (
            <div className="flex flex-col gap-4 md:gap-8">
              {images.map(img => (
                <div 
                  key={img.id} 
                  className={`win95-outset p-1 md:p-2 bg-[#c0c0c0] transition-colors ${lastActiveImageId === img.id ? 'bg-[#d0d0d0]' : ''}`}
                  onClick={() => setLastActiveImageId(img.id)}
                >
                  <div className="font-bold mb-1 md:mb-2 text-xs md:text-sm truncate flex justify-between items-center">
                    <span className="truncate">{img.name}</span>
                    <span className="shrink-0 ml-2">({img.naturalWidth}x{img.naturalHeight})</span>
                  </div>
                  <div className="overflow-x-auto win95-scroll">
                    <div 
                      className="relative inline-block border-2 border-black"
                      ref={el => { if (el) containerRefs.current.set(img.id, el); }}
                      onMouseDown={(e) => handleMouseDown(e, img.id)}
                      style={{ cursor: 'crosshair', userSelect: 'none', minWidth: 'fit-content' }}
                    >
                      <img 
                        src={img.previewUrl} 
                        alt={img.name} 
                        className="max-w-full h-auto block" 
                        draggable={false}
                        ref={el => { if (el) imageRefs.current.set(img.id, el); }}
                      />
                      
                      {/* Render existing crops */}
                      {crops.filter(c => c.imageId === img.id).map(crop => (
                        <div
                          key={crop.id}
                          className="absolute border-2 border-dashed border-red-500 bg-red-500/20"
                          style={{
                            left: `${crop.x * 100}%`,
                            top: `${crop.y * 100}%`,
                            width: `${crop.width * 100}%`,
                            height: `${crop.height * 100}%`,
                          }}
                          onMouseDown={(e) => handleCropMouseDown(e, crop, 'drag')}
                        >
                          <div className="absolute -top-5 md:-top-6 left-0 bg-red-500 text-white text-[10px] md:text-xs px-1 whitespace-nowrap">
                            {crop.name}
                          </div>
                          <div 
                            className="absolute bottom-0 right-0 w-4 h-4 md:w-5 md:h-5 bg-red-500 cursor-se-resize border border-white"
                            onMouseDown={(e) => handleCropMouseDown(e, crop, 'resize')}
                          />
                        </div>
                      ))}

                      {/* Render currently drawing crop */}
                      {interaction.type === 'draw' && interaction.imageId === img.id && currentDrawCrop && (
                        <div
                          className="absolute border-2 border-dashed border-blue-500 bg-blue-500/20 pointer-events-none"
                          style={{
                            left: `${currentDrawCrop.x! * 100}%`,
                            top: `${currentDrawCrop.y! * 100}%`,
                            width: `${currentDrawCrop.width! * 100}%`,
                            height: `${currentDrawCrop.height! * 100}%`,
                          }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Tools */}
      <div className="w-full md:w-[320px] lg:w-[360px] flex flex-col gap-2 md:gap-4 shrink-0 md:h-[calc(100vh-160px)]">
        
        {/* GLOBAL_SETTINGS.INI */}
        <div className="win95-outset flex flex-col shadow-lg shrink-0">
          <div className="win95-titlebar px-2 py-1 text-sm md:text-base">GLOBAL_SETTINGS.INI</div>
          <div className="p-2 bg-[#c0c0c0] flex flex-col gap-2 md:gap-4">
            
            {/* Manual Insert Selection */}
            <div className="win95-inset p-2 bg-white">
              <div className="font-bold text-sm">Create exact selection:</div>
              <div className="text-xs text-gray-500 mb-2">For last active image</div>
              <div className="flex gap-2 items-center mb-2">
                <input 
                  type="number" 
                  value={manualCropW} 
                  onChange={e => setManualCropW(Number(e.target.value))} 
                  className="win95-inset w-full px-1 min-w-0" 
                />
                <span className="shrink-0">x</span>
                <input 
                  type="number" 
                  value={manualCropH} 
                  onChange={e => setManualCropH(Number(e.target.value))} 
                  className="win95-inset w-full px-1 min-w-0" 
                />
              </div>
              <button onClick={insertManualCrop} className="win95-button w-full py-1 text-sm font-bold text-gray-800">
                [+] Insert Frame
              </button>
            </div>

            {/* Mass Resize */}
            <div className="win95-inset p-2 bg-white">
              <div className="font-bold text-sm mb-2">Mass resize (export):</div>
              <div className="flex flex-col gap-2 mb-2">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-sm shrink-0">Width:</span>
                  <input 
                    type="number" 
                    value={globalWidth || ''} 
                    onChange={e => setGlobalWidth(e.target.value ? Number(e.target.value) : undefined)} 
                    className="win95-inset w-20 px-1 min-w-0" 
                  />
                </div>
                <div className="flex justify-between items-center gap-2">
                  <span className="text-sm shrink-0">Height:</span>
                  <input 
                    type="number" 
                    value={globalHeight || ''} 
                    onChange={e => setGlobalHeight(e.target.value ? Number(e.target.value) : undefined)} 
                    className="win95-inset w-20 px-1 min-w-0" 
                  />
                </div>
              </div>
              <button onClick={applyGlobalSize} className="win95-button w-full py-1 text-sm text-gray-800">
                Apply to all ↓
              </button>
            </div>

            {/* Download ZIP Button */}
            <button 
              onClick={downloadAllZip} 
              disabled={crops.length === 0}
              className="win95-button py-2 font-bold text-base md:text-lg flex items-center justify-center gap-2 mt-2"
            >
              <span>💾</span> Export All to ZIP ({crops.length})
            </button>
          </div>
        </div>

        {/* Slices Manager */}
        <div className="win95-outset flex-1 flex flex-col min-h-[40vh] md:min-h-0 shadow-lg">
          <div className="win95-titlebar px-2 py-1 text-sm md:text-base">Slices Manager ({crops.length})</div>
          <div className="p-1 md:p-2 bg-[#c0c0c0] flex-1 overflow-y-auto win95-scroll flex flex-col gap-2">
            {crops.length === 0 ? (
              <div className="text-sm text-gray-600 italic p-2 text-center">Draw on images to create slices.</div>
            ) : (
              crops.map(crop => {
                const img = images.find(i => i.id === crop.imageId);
                const originalW = img ? Math.round(crop.width * img.naturalWidth) : 0;
                const originalH = img ? Math.round(crop.height * img.naturalHeight) : 0;

                return (
                  <div key={crop.id} className="win95-inset p-2 bg-white text-sm flex flex-col gap-2">
                    <div className="flex justify-between items-center gap-2">
                      <input 
                        type="text" 
                        value={crop.name}
                        onChange={e => setCrops(prev => prev.map(c => c.id === crop.id ? { ...c, name: e.target.value } : c))}
                        className="win95-inset px-1 flex-1 min-w-0 font-bold"
                      />
                      <button 
                        onClick={() => setCrops(prev => prev.filter(c => c.id !== crop.id))}
                        className="win95-button px-2 text-red-600 font-bold shrink-0"
                      >
                        X
                      </button>
                    </div>
                    
                    {/* Editable Original Size */}
                    <div className="flex gap-1 items-center text-xs">
                      <span className="w-10 shrink-0 text-gray-600">Orig:</span>
                      <input 
                        type="number" 
                        value={originalW}
                        onChange={e => updateOriginalSize(crop.id, crop.imageId, Number(e.target.value), undefined)}
                        className="win95-inset w-full min-w-0 px-1"
                      />
                      <span className="shrink-0">x</span>
                      <input 
                        type="number" 
                        value={originalH}
                        onChange={e => updateOriginalSize(crop.id, crop.imageId, undefined, Number(e.target.value))}
                        className="win95-inset w-full min-w-0 px-1"
                      />
                    </div>
                    
                    {/* Editable Export Size */}
                    <div className="flex gap-1 items-center text-xs">
                      <span className="w-10 shrink-0 text-gray-600">Export:</span>
                      <input 
                        type="number" 
                        value={crop.targetWidth || ''} 
                        placeholder={originalW.toString()}
                        onChange={e => setCrops(prev => prev.map(c => c.id === crop.id ? { ...c, targetWidth: e.target.value ? Number(e.target.value) : undefined } : c))}
                        className="win95-inset w-full min-w-0 px-1"
                      />
                      <span className="shrink-0">x</span>
                      <input 
                        type="number" 
                        value={crop.targetHeight || ''} 
                        placeholder={originalH.toString()}
                        onChange={e => setCrops(prev => prev.map(c => c.id === crop.id ? { ...c, targetHeight: e.target.value ? Number(e.target.value) : undefined } : c))}
                        className="win95-inset w-full min-w-0 px-1"
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-1 mt-1">
                      <button 
                        onClick={() => duplicateCrop(crop)}
                        className="win95-button flex-1 py-1 text-xs flex items-center justify-center gap-1"
                        title="Duplicate this slice"
                      >
                        <span>📋</span> Copy
                      </button>
                      <button 
                        onClick={() => downloadCrop(crop)}
                        className="win95-button flex-1 py-1 text-xs flex items-center justify-center gap-1"
                      >
                        <span>⬇️</span> Save
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

// --- Main App ---
export default function App() {
  const [page, setPage] = useState('home');

  return (
    <div className="min-h-screen flex flex-col retro-font bg-[#008080] text-black">
      <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col px-1 md:px-0">
        <NavBar page={page} setPage={setPage} />
        <main className="flex-1 p-1 md:p-2 flex flex-col">
          {page === 'home' && <CropTool />}
          {page === 'about' && <About />}
          {page === 'guestbook' && <Guestbook />}
          {page === 'contact' && <Contact />}
        </main>
      </div>
      <Footer />
    </div>
  );
}

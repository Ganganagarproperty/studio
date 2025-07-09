'use client';

import { useState, useMemo, useEffect, useTransition } from 'react';
import Image from 'next/image';
import { Search, ZoomIn, ZoomOut, X, PlusCircle, Loader2, Edit, Trash2 } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAppStore } from '@/hooks/use-app-store';
import { useToast } from '@/hooks/use-toast';
import { addMapAction, deleteMapAction, updateMapAction } from '@/lib/actions';
import type { MapData } from '@/lib/types';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';

const staticMapsData = [
  { name: 'Ganganagar Master Plan', image: '00021.jpg' },
  { name: 'Adarsh colony', image: 'ri_1.jpeg' },
  { name: 'Adarsh colony', image: 'ri_2.jpeg' },
  { name: 'Advocate colony', image: 'ri_3.jpeg' },
  { name: 'Aggarsain Nagar S.NO. 3', image: 'ri_4.jpeg' },
  { name: 'Aggarsain Nagar S.NO. 3', image: 'ri_5.jpeg' },
  { name: 'Aggarsain Nagar 2ND', image: 'ri_6.jpeg' },
  { name: 'AGGARWAL COLONY', image: 'ri_7.jpeg' },
  { name: 'AMBA VIHAR', image: 'ri_8.jpeg' },
  { name: 'AMBEY VALLY', image: 'ri_9.jpeg' },
  { name: 'AMBICA CITY', image: 'ri_10.jpeg' },
  { name: 'AMBIKA ENCLAVE-2', image: 'ri_11.jpeg' },
  { name: 'AMBIKA ENCLAVE', image: 'ri_12.jpeg' },
  { name: 'AMRIT VIHAR', image: 'ri_13.jpeg' },
  { name: 'ANAND VIHAR COLONY', image: 'ri_14.jpeg' },
  { name: 'ANAND VIHAR-2', image: 'Remini20210808161324859.jpg' },
  { name: 'ANAND VIHAR RESIDENCY', image: 'ri_15.jpeg' },
  { name: 'ANJINI VIHAR', image: 'ri_16.jpeg' },
  { name: 'ANUPAM VIHAR', image: 'ri_17.jpeg' },
  { name: 'ARAVALI HOMES', image: '20210913_200917670.jpg' },
  { name: 'AULAKH NAGAR', image: 'ri_18.jpeg' },
  { name: 'BABA RAMDEV COLONY', image: 'ri_19.jpeg' },
  { name: 'BADA BAZAR', image: 'ri_20.jpeg' },
  { name: 'BAJRANG VIHAR', image: 'ri_21.jpeg' },
  { name: 'BAJRANG VIHAR', image: 'ri_22.jpeg' },
  { name: 'BAJRANG VIHAR', image: 'ri_23.jpeg' },
  { name: 'BALAJI DHAAM', image: 'ri_24.jpeg' },
  { name: 'BALAJI ENCLAVE', image: 'ri_25.jpeg' },
  { name: 'BALAJI NAGRI', image: 'ri_26.jpeg' },
  { name: 'BALAJI VIHAR', image: 'ri_27.jpeg' },
  { name: 'BAUEET AVENUE', image: 'ri_28.jpeg' },
  { name: 'BAPU NAGAR', image: 'ri_29.jpeg' },
  { name: 'BASANT KUNG EXTANTION', image: 'ri_30.jpeg' },
  { name: 'BHOLE SHANKAR COLONY', image: 'ri_31.jpeg' },
  { name: 'BIRBAL NAGAR', image: 'ri_32.jpeg' },
  { name: 'CITY BOLLYWOOD', image: '20210924_145530561.jpg' },
  { name: 'CHAITALI ENCLAVE', image: 'IMG_20210728_224351.jpg' },
  { name: 'DAAL COLONY-1', image: 'ri_34.jpeg' },
  { name: 'DAAL NAGAR-2nd', image: 'ri_35.jpeg' },
  { name: 'DARSHAN NAGAR', image: 'ri_36.jpeg' },
  { name: 'DASHMESH ENCALVE', image: 'ri_37.jpeg' },
  { name: 'DIAMOND CITY', image: 'ri_38.jpeg' },
  { name: 'DIKSHA ENCLAVE', image: 'ri_39.jpeg' },
  { name: 'DINESH KII PATTI', image: 'ri_40.jpeg' },
  { name: 'DOCTOR COLONY', image: 'ri_41.jpeg' },
  { name: 'DREAM CITY', image: 'ri_42.jpeg' },
  { name: "DREAM'S VATIKA", image: 'ri_43.jpeg' },
  { name: 'DURGA ENCLAVE', image: 'ri_44.jpeg' },
  { name: 'DURGA VIHAR', image: 'ri_45.jpeg' },
  { name: 'FRIENDS VIHAR - 1', image: 'ri_46.jpeg' },
  { name: 'FRIENDS VIHAR PHASE 2', image: 'ri_47.jpeg' },
  { name: 'GJANAND VIHAR', image: 'ri_48.jpeg' },
  { name: 'GANESH CITY', image: 'ri_49.jpeg' },
  { name: 'GANESH CITY 2', image: 'ri_50.jpeg' },
  { name: 'GANESH VIHAR', image: 'ri_51.jpeg' },
  { name: 'GANESH VIHAR phase-3rd', image: 'ri_52.jpeg' },
  { name: 'GANESH VIHAR EXT', image: 'ri_53.jpeg' },
  { name: 'GANGA COLONY', image: 'ri_54.jpeg' },
  { name: 'GANPATI NAGAR - 3', image: 'ri_55.jpeg' },
  { name: 'GANPATI NAGAR', image: 'ri_56.jpeg' },
  { name: 'GANPATI NAGAR', image: 'ri_57.jpeg' },
  { name: 'GANPATI NAGAR - 2', image: 'ri_58.jpeg' },
  { name: 'GANPATI VIHAR', image: 'ri_59.jpeg' },
  { name: 'GARG COLONY', image: 'IMG-20210725-WA0008.jpg' },
  { name: 'GAUTAM BUDH NAGAR', image: 'Kaagaz_20210726_224420691133-1.jpg' },
  { name: 'GAUTAM BUDH NAGAR', image: 'Kaagaz_20210727_221431530711-1 (1).jpg' },
  { name: 'GOKUL DHAM', image: 'ri_60.jpeg' },
  { name: 'GOVIND NAGAR', image: 'ri_61.jpeg' },
  { name: 'GOVIND NAGAR - 2', image: 'ri_62.jpeg' },
  { name: 'GOVIND VIHAR', image: 'ri_63.jpeg' },
  { name: 'GREEN CITY', image: 'ri_64.jpeg' },
  { name: 'GREEN ENCLAVE', image: 'ri_65.jpeg' },
  { name: 'GREEN ESTATE', image: 'ri_66.jpeg' },
  { name: 'GREEN VALLEY', image: 'ri_67.jpeg' },
  { name: 'GULABI BAAG', image: 'ri_68.jpeg' },
  { name: 'GURU NANAK VIHAR', image: 'ri_69.jpeg' },
  { name: 'HOME LAND', image: 'ri_70.jpeg' },
  { name: 'HANUMAN COLONY', image: 'ri_71.jpeg' },
  { name: 'HANUMAN NAGAR', image: 'ri_72.jpeg' },
  { name: 'HARDEV NAGAR', image: 'ri_73.jpeg' },
  { name: 'HARMAN VILLAS', image: 'ri_74.jpeg' },
  { name: 'HOME LAND 2', image: 'PicsArt_07-26-06.31.50.jpg' },
  { name: 'J.B.VIHAR', image: 'ri_76.jpeg' },
  { name: 'JAGDAMBA VIHAR', image: 'ri_77.jpeg' },
  { name: 'JAHAN ENCLAVES', image: 'ri_78.jpeg' },
  { name: 'JANKI NAGAR', image: 'ri_79.jpeg' },
  { name: 'JINDAL COLONY', image: 'ri_80.jpeg' },
  { name: 'JINDAL COLONY', image: 'ri_81.jpeg' },
  { name: 'JMD ENCLAVES', image: 'ri_82.jpeg' },
  { name: 'JOTI NAGAR', image: 'ri_83.jpeg' },
  { name: 'JOTI NAGAR', image: 'ri_84.jpeg' },
  { name: 'KAILASH PURI', image: 'ri_85.jpeg' },
  { name: 'KAILASH NAGAR-2ND', image: 'ri_86.jpeg' },
  { name: 'KAILASH NAGAR', image: 'ri_87.jpeg' },
  { name: 'KRISHI UPAJ MANDI SMITI YARD', image: 'ri_88.jpeg' },
  { name: 'KIRTI COLONY', image: 'ri_89.jpeg' },
  { name: 'PALIKA BAAZAR', image: 'KRISHNA COTTON CHANGE1_page-0001.jpg' },
  { name: 'KUNG VIHAR-2', image: 'ri_91.jpeg' },
  { name: 'LIC COLONY', image: 'ri_92.jpeg' },
  { name: 'MADHUVAN COLONY', image: 'ri_93.jpeg' },
  { name: 'MAHADEV NAGAR.IND', image: 'ri_94.jpeg' },
  { name: 'MAHADEV NAGAR', image: 'ri_95.jpeg' },
  { name: 'MAHAVIR INTERNATIONAL COLONY', image: 'ri_96.jpeg' },
  { name: 'MAHESH NAGAR', image: 'ri_97.jpeg' },
  { name: 'MANGAT COLONY', image: 'ri_98.jpeg' },
  { name: 'MANSAROVAR', image: 'ri_99.jpeg' },
  { name: 'MEEL COLONY', image: 'ri_100.jpeg' },
  { name: 'METRO CITY', image: 'ri_101.jpeg' },
  { name: 'MURARI NAGAR', image: 'ri_102.jpeg' },
  { name: 'MURARI NAGAR', image: 'ri_103.jpeg' },
  { name: 'NANAK COLONY', image: 'ri_104.jpeg' },
  { name: 'NAND VIHAR', image: 'ri_105.jpeg' },
  { name: 'NEELKANTH COLONY', image: 'ri_106.jpeg' },
  { name: 'NEELKANTH ENCLAVE', image: 'ri_107.jpeg' },
  { name: 'NEELKANTH FARM HOUSE', image: 'ri_108.jpeg' },
  { name: 'NEHRA NAGAR', image: 'ri_109.jpeg' },
  { name: 'NEHRA NAGAR', image: 'ri_110.jpeg' },
  { name: 'NEHRU NAGAR 1st', image: 'ri_111.jpeg' },
  { name: 'NEHRU NAGAR 2nd', image: 'ri_112.jpeg' },
  { name: 'NEW GANGA CITY', image: 'ri_113.jpeg' },
  { name: 'NEW GANDHI NAGAR', image: 'ri_114.jpeg' },
  { name: 'NEW LOHA,PLYWOOD,HARDWARE &amp; SANITARY MARKET', image: 'ri_115.jpeg' },
  { name: 'OFFICER COLONY', image: 'ri_116.jpeg' },
  { name: 'PANCHVATI', image: 'ri_117.jpeg' },
  { name: 'PRAKASH NAGAR', image: 'ri_118.jpeg' },
  { name: 'PARTAP NAGAR', image: 'ri_119.jpeg' },
  { name: 'PARVATI NAGAR', image: 'ri_120.jpeg' },
  { name: 'PAWAN PURI 2ND', image: 'ri_121.jpeg' },
  { name: 'PAWAN PURI', image: 'ri_122.jpeg' },
  { name: 'PREM NAGAR', image: 'ri_123.jpeg' },
  { name: 'PUNJABI BAAG-1', image: 'ri_124.jpeg' },
  { name: 'PUNJABI BAAG SCHEME 3', image: 'ri_125.jpeg' },
  { name: 'PUNJABI BAAG 2ND', image: 'ri_126.jpeg' },
  { name: 'PUNJABI CITY', image: 'ri_127.jpeg' },
  { name: 'RAJA BAAG', image: 'ri_128.jpeg' },
  { name: 'RAJYA KARAMCHAARI COLONY', image: 'ri_129.jpeg' },
  { name: 'RAMESH COLONY', image: 'ri_130.jpeg' },
  { name: 'RIDHI GANESH CITY', image: 'ri_131.jpeg' },
  { name: 'RIDHI SIDHI ENCLAVE', image: 'PicsArt_07-26-06.52.44.jpg' },
  { name: 'RIDHI SIDHI-2', image: 'PicsArt_07-26-11.12.17.jpg' },
  { name: 'RIDHI SIDHI AASHIANA / AASHIYANA', image: 'RS AASHIANA_page-0001.jpg' },
  { name: 'RIDHI SIDHI TOWN', image: 'IMG_20210911_235056.jpg' },
  { name: 'RIDHI SIDHI VIHAR', image: 'PicsArt_09-15-04.18.18.jpg' },
  { name: 'RANGOLI GARDEN', image: 'RANGOLI GARDEN-1.jpg' },
  { name: 'ANANTA FARMHOUSE', image: 'WhatsApp Image 2022-08-09 at 4.22.59 PM (1).jpeg' },
  { name: 'SHREE RADHEY ENCLAVE', image: 'WhatsApp Image 2022-08-09 at 4.22.59 PM.jpeg' },
  { name: 'SHREENATH HOMES', image: 'WhatsApp Image 2022-08-09 at 4.22.58 PM.jpeg' },
  { name: 'RIDHI SIDHI 6 FARM HOUSE PROJECT', image: 'WhatsApp Image 2022-08-09 at 4.21.09 PM.jpeg' },
  { name: 'RIDHI SIDHI VIHAR 2', image: 'WhatsApp Image 2022-08-09 at 4.21.08 PM (2).jpeg' },
  { name: 'RIDHI SIDHI 5', image: 'WhatsApp Image 2022-08-09 at 4.21.08 PM (1).jpeg' },
  { name: 'RIDHI SIDHI CLOTH MARKET', image: 'WhatsApp Image 2022-08-09 at 4.21.08 PM.jpeg' },
  { name: 'RIDHI SIDHI HIGH STREET COMMERCIAL PROJECT', image: 'WhatsApp Image 2022-08-09 at 4.21.07 PM (1).jpeg' },
  { name: 'RIDHI SIDHI 4', image: 'WhatsApp Image 2022-08-09 at 4.21.07 PM.jpeg' },
  { name: 'RIDHI SIDHI 3', image: 'WhatsApp Image 2022-08-09 at 4.21.06 PM (1).jpeg' },
  { name: 'RADHEY ENCLAVE', image: 'https://firebasestorage.googleapis.com/v0/b/ganganagar-property.appspot.com/o/WhatsApp%20Image%202022-11-27%20at%204.42.53%20PM.jpeg?alt=media&amp;token=550f1d93-aa45-4dd0-a7c6-41ad951c713b' },
  { name: 'RIDHI SIDHI-3 / RIDHI SIDHI THIRD/ RIDHI SIDHI ENCLAVE- 3', image: '0001.jpg' },
  { name: 'RIDHI VINAYAK', image: 'ri_134.jpeg' },
  { name: 'ROYAL CITY', image: 'ri_135.jpeg' },
  { name: 'S TIRTH SAINI KI DHANI', image: 'ri_136.jpeg' },
  { name: 'SADBHAVNA NAGAR', image: 'ri_137.jpeg' },
  { name: 'SAINI ENCLAVE', image: 'ri_138.jpeg' },
  { name: 'SANJAY GANDHI COLONY', image: 'ri_139.jpeg' },
  { name: 'SARASWATI NAGAR', image: 'ri_140.jpeg' },
  { name: 'SATYA NAGAR-2', image: 'ri_141.jpeg' },
  { name: 'SATYAM NAGAR', image: 'ri_142.jpeg' },
  { name: 'SECTOR 17 MARKET', image: 'ri_143.jpeg' },
  { name: 'SEEP VIHAR (RAMDEV VIHAR-2ND)', image: 'ri_144.jpeg' },
  { name: 'SHALIMAR BAGH', image: 'ri_145.jpeg' },
  { name: 'SHANKAR COLONY 3', image: 'ri_146.jpeg' },
  { name: 'SHANTI KUNJ', image: 'ri_147.jpeg' },
  { name: 'SHANTI NAGAR PHASE 1', image: 'ri_148.jpeg' },
  { name: 'Sunview Farms', image: 'IMG-20220809-WA0012.jpg' },
  { name: 'SHARP PLAZA', image: 'ri_149.jpeg' },
  { name: 'SHASTRI NAGAR', image: 'ri_150.jpeg' },
  { name: 'SHIVAJI NAGAR 3', image: 'ri_151.jpeg' },
  { name: 'SHIV GANESH MARKET', image: 'ri_152.jpeg' },
  { name: 'SHIVAJI COLONY', image: 'ri_153.jpeg' },
  { name: 'SHIVAJI NAGAR 2ND', image: 'ri_154.jpeg' },
  { name: 'SHIVAJI NAGAR 3', image: 'ri_155.jpeg' },
  { name: 'SHIVAJI NAGAR 1', image: 'ri_156.jpeg' },
  { name: 'SHIVALIK ENCLAVE 2ND', image: 'ri_157.jpeg' },
  { name: 'SHIVALIK ENCLAVE 1', image: 'ri_158.jpeg' },
  { name: 'SHIVAM CITY', image: 'ri_159.jpeg' },
  { name: 'SHIVAM ENCLAVE', image: 'ri_160.jpeg' },
  { name: 'SHRI BALA JI LOHA,PLYWOOD &amp; HARDWARE MARKET', image: 'ri_161.jpeg' },
  { name: 'SHRI GANESH RIDHI SIDHI ENCLAVE', image: 'ri_162.jpeg' },
  { name: 'SHREE GANGA ENCLAVE', image: 'ri_163.jpeg' },
  { name: 'SHREENATH ENCLAVE', image: 'IMG-20210618-WA0016.jpg' },
  { name: 'SHREENATH HOMES', image: 'IMG-20210618-WA0013.jpg' },
  { name: 'SRI GURU NAGAR', image: 'ri_164.jpeg' },
  { name: 'SHRI MAHADEV ENCLAVE', image: 'ri_165.jpeg' },
  { name: 'SHRI RAM COLONY', image: 'ri_166.jpeg' },
  { name: 'SIDHARTH COLONY', image: 'ri_167.jpeg' },
  { name: 'SIDHI VINAYAK ENCLAVE', image: 'ri_168.jpeg' },
  { name: 'SIHAG COLONY', image: 'ri_169.jpeg' },
  { name: 'SILVER CITY', image: 'ri_170.jpeg' },
  { name: 'SINDHI COLONY 2', image: 'ri_171.jpeg' },
  { name: 'SINDHI COLONY', image: 'ri_172.jpeg' },
  { name: 'SOUTH CITY', image: 'FOR PRINT-Model_page-0001.jpg' },
  { name: 'SQ NO 48', image: 'ri_173.jpeg' },
  { name: 'SRI RAM COLONY', image: 'ri_174.jpeg' },
  { name: 'SRI RAM NAGAR', image: 'ri_175.jpeg' },
  { name: 'SUKH SAGAR COLONY', image: 'ri_176.jpeg' },
  { name: 'SUKH SAGAR COLONY', image: 'ri_177.jpeg' },
  { name: 'SUN CITY', image: 'ri_178.jpeg' },
  { name: 'SUPER MARKET', image: 'ri_179.jpeg' },
  { name: 'SURYA NAGAR', image: 'ri_180.jpeg' },
  { name: 'SWAMI COLONY', image: 'ri_181.jpeg' },
  { name: 'SWAMI VIVEKANAND COLONY', image: 'ri_182.jpeg' },
  { name: 'TRANSPORT NAGAR', image: 'ri_183.jpeg' },
  { name: 'TIRUPATI NAGAR', image: 'ri_184.jpeg' },
  { name: 'VK CITY', image: 'ri_185.jpeg' },
  { name: 'VAISHALI BAAG', image: 'ri_186.jpeg' },
  { name: 'VAISHALI NAGAR', image: 'ri_187.jpeg' },
  { name: 'VAISHALI NAGAR PART 1', image: 'ri_188.jpeg' },
  { name: 'VARINDAVAN VIHAR', image: 'ri_189.jpeg' },
  { name: 'VASUDEV ENCLAVE', image: 'ri_190.jpeg' },
  { name: 'VIDHYA DEEP VIHAR', image: 'ri_191.jpeg' },
  { name: 'VIDHYA VIHAR', image: 'ri_192.jpeg' },
  { name: 'VIDYUT COLONY', image: 'ri_193.jpeg' },
  { name: 'VIKAS PURI', image: 'ri_194.jpeg' },
  { name: 'VINAYAK COLONY', image: 'ri_195.jpeg' },
  { name: 'VINOBA BASTI', image: 'ri_196.jpeg' },
  { name: 'VISHAWWKARMA COLONY', image: 'ri_197.jpeg' },
  { name: 'VISHAVAVKARMA MOTOR MARKET', image: 'ri_198.jpeg' },
  { name: 'VISHWANATH COLONY', image: 'ri_199.jpeg' },
  { name: 'VK HOMES', image: '20210913_200917670.jpg' },
];
const GITHUB_BASE_URL = 'https://raw.githubusercontent.com/Ganganagarproperty/pdf/main/';

const formatImageUrl = (imageName: string) => {
  if (!imageName) return 'https://placehold.co/600x400.png';
  if (imageName.startsWith('http')) {
    return imageName;
  }
  return GITHUB_BASE_URL + imageName.replace(/ /g, '%20');
};

const MapCardSkeleton = () => (
    <Card className="overflow-hidden">
        <CardContent className="p-0 flex flex-col h-full">
            <Skeleton className="w-full aspect-[4/5]" />
            <div className="p-4">
                <Skeleton className="h-5 w-3/4 mx-auto" />
            </div>
        </CardContent>
    </Card>
)

export default function MapPage() {
  const { t } = useTranslation();
  const { user, isPremium } = useAppStore();
  const { toast } = useToast();

  const [allMaps, setAllMaps] = useState&lt;MapData[]&gt;([]);
  const [loading, setLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMap, setSelectedMap] = useState&lt;MapData | null&gt;(null);
  const [zoom, setZoom] = useState(1);
  const [imageDimensions, setImageDimensions] = useState&lt;{width: number, height: number} | null&gt;(null);
  
  const [isAddMapOpen, setIsAddMapOpen] = useState(false);
  const [newMapName, setNewMapName] = useState('');
  const [newMapFile, setNewMapFile] = useState&lt;File | null&gt;(null);

  const [mapToDelete, setMapToDelete] = useState&lt;MapData | null&gt;(null);
  const [mapToEdit, setMapToEdit] = useState&lt;MapData | null&gt;(null);
  const [editedMapName, setEditedMapName] = useState('');
  const [editedMapFile, setEditedMapFile] = useState&lt;File | null&gt;(null);

  const [isSubmitting, startSubmitting] = useTransition();
  const [isDeleting, startDeleting] = useTransition();
  const [isUpdating, startUpdating] = useTransition();


  useEffect(() =&gt; {
    setLoading(true);
    const staticMapsFormatted: MapData[] = staticMapsData.map((m, i) =&gt; ({
      id: `static-${i}`,
      name: m.name,
      image: m.image,
    }));
    
    staticMapsFormatted.sort((a, b) =&gt; a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
    
    setAllMaps(staticMapsFormatted);
    setLoading(false);
  }, []);
  
  useEffect(() =&gt; {
    if (mapToEdit) {
        setEditedMapName(mapToEdit.name);
        setEditedMapFile(null);
    }
  }, [mapToEdit]);

  const filteredMaps = useMemo(() =&gt; {
    if (!searchQuery) return allMaps;
    return allMaps.filter(map =&gt;
      map.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, allMaps]);

  const handleOpenModal = (map: MapData) =&gt; {
    setSelectedMap(map);
    setZoom(1); 
    setImageDimensions(null);
  };
  
  const handleCloseModal = () =&gt; {
      setSelectedMap(null);
      setImageDimensions(null);
  }

  const handleAddMapSubmit = async (e: React.FormEvent) =&gt; {
    e.preventDefault();
    if (!user || !newMapName || !newMapFile) {
        toast({ variant: 'destructive', title: 'Missing Information', description: 'Please provide a name and select an image file.' });
        return;
    }

    startSubmitting(async () =&gt; {
        const formData = new FormData();
        formData.append('name', newMapName);
        formData.append('file', newMapFile);

        const result = await addMapAction(formData, user.uid);

        if (result.error || !result.newMap) {
            toast({ variant: 'destructive', title: 'Upload Failed', description: result.error });
        } else {
            toast({ title: 'Success', description: 'Map has been added successfully!' });
            setAllMaps(prev =&gt; [...prev, result.newMap!].sort((a, b) =&gt; a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })));
            setIsAddMapOpen(false);
            setNewMapName('');
            setNewMapFile(null);
        }
    });
  }
  
  const handleDeleteMap = async () =&gt; {
    if (!mapToDelete || !user) return;
    if (mapToDelete.id.startsWith('static-')) {
        toast({ variant: 'destructive', title: 'Action Not Allowed', description: 'This is a default map and cannot be deleted.' });
        setMapToDelete(null);
        return;
    }
    startDeleting(async () =&gt; {
        const result = await deleteMapAction(mapToDelete.id, user.uid);
        if (result.error) {
            toast({ variant: 'destructive', title: 'Deletion Failed', description: result.error });
        } else {
            toast({ title: 'Success', description: result.success });
            setAllMaps(prev =&gt; prev.filter(m =&gt; m.id !== mapToDelete.id));
        }
        setMapToDelete(null);
    });
  };

  const handleUpdateMapSubmit = async (e: React.FormEvent) =&gt; {
      e.preventDefault();
      if (!mapToEdit || !user || !editedMapName) return;
      if (mapToEdit.id.startsWith('static-')) {
        toast({ variant: 'destructive', title: 'Action Not Allowed', description: 'This is a default map and cannot be modified.' });
        setMapToEdit(null);
        return;
      }

      startUpdating(async () =&gt; {
          const formData = new FormData();
          formData.append('mapId', mapToEdit.id);
          formData.append('name', editedMapName);
          if (editedMapFile) {
              formData.append('file', editedMapFile);
          }
          const result = await updateMapAction(formData, user.uid);

          if (result.error || !result.map) {
              toast({ variant: 'destructive', title: 'Update Failed', description: result.error });
          } else {
              toast({ title: 'Success', description: 'Map updated successfully!' });
              setAllMaps(prev =&gt; prev.map(m =&gt; m.id === result.map!.id ? result.map! : m).sort((a, b) =&gt; a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })));
              setMapToEdit(null);
          }
      });
  };


  return (
    &lt;div className="container py-12"&gt;
      &lt;div className="text-center mb-12"&gt;
        &lt;h1 className="text-3xl md:text-4xl font-bold font-headline mb-2"&gt;{t('mapPageTitle')}&lt;/h1&gt;
        &lt;p className="text-muted-foreground max-w-2xl mx-auto"&gt;{t('mapPageDesc')}&lt;/p&gt;
      &lt;/div&gt;

      &lt;div className="sticky top-[81px] z-40 bg-background/90 backdrop-blur-sm mb-8 py-4"&gt;
        &lt;div className="relative max-w-lg mx-auto flex items-center gap-4"&gt;
          &lt;div className="relative flex-grow"&gt;
            &lt;Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" /&gt;
            &lt;Input
              type="search"
              placeholder={t('searchMapPlaceholder')}
              className="w-full pl-10 h-12 text-base"
              value={searchQuery}
              onChange={(e) =&gt; setSearchQuery(e.target.value)}
            /&gt;
          &lt;/div&gt;
          {isPremium &amp;&amp; (
            &lt;Dialog open={isAddMapOpen} onOpenChange={setIsAddMapOpen}&gt;
                &lt;DialogTrigger asChild&gt;
                    &lt;Button size="icon" className="h-12 w-12 flex-shrink-0"&gt;
                        &lt;PlusCircle className="h-6 w-6" /&gt;
                        &lt;span className="sr-only"&gt;Add Map&lt;/span&gt;
                    &lt;/Button&gt;
                &lt;/DialogTrigger&gt;
                &lt;DialogContent&gt;
                    &lt;DialogHeader&gt;
                        &lt;DialogTitle&gt;Add a New Map&lt;/DialogTitle&gt;
                    &lt;/DialogHeader&gt;
                    &lt;form onSubmit={handleAddMapSubmit} className="grid gap-4 py-4"&gt;
                        &lt;div className="grid gap-2"&gt;
                            &lt;Label htmlFor="map-name"&gt;Map Name&lt;/Label&gt;
                            &lt;Input id="map-name" value={newMapName} onChange={(e) =&gt; setNewMapName(e.target.value)} required /&gt;
                        &lt;/div&gt;
                        &lt;div className="grid gap-2"&gt;
                            &lt;Label htmlFor="map-file"&gt;Map Image&lt;/Label&gt;
                            &lt;Input id="map-file" type="file" accept="image/*" onChange={(e) =&gt; setNewMapFile(e.target.files?.[0] || null)} required /&gt;
                        &lt;/div&gt;
                    
                        &lt;DialogFooter className="mt-4"&gt;
                            &lt;Button type="submit" disabled={isSubmitting}&gt;
                                {isSubmitting &amp;&amp; &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt;}
                                {isSubmitting ? 'Uploading...' : 'Upload Map'}
                            &lt;/Button&gt;
                        &lt;/DialogFooter&gt;
                    &lt;/form&gt;
                &lt;/DialogContent&gt;
            &lt;/Dialog&gt;
          )}
        &lt;/div&gt;
      &lt;/div&gt;

      {loading ? (
         &lt;div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"&gt;
            {[...Array(12)].map((_, i) =&gt; &lt;MapCardSkeleton key={i} /&gt;)}
         &lt;/div&gt;
      ) : filteredMaps.length &gt; 0 ? (
         &lt;div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"&gt;
            {filteredMaps.map((map) =&gt; (
              &lt;Card 
                key={map.id} 
                className="group overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-primary/20 hover:shadow-lg flex flex-col"
              &gt;
                &lt;CardContent 
                    className="p-0 flex-grow cursor-pointer"
                    onClick={() =&gt; handleOpenModal(map)}
                &gt;
                  &lt;div className="relative w-full aspect-[4/5] bg-muted"&gt;
                    &lt;img
                      src={formatImageUrl(map.image)}
                      alt={map.name}
                      className="object-contain w-full h-full"
                    /&gt;
                  &lt;/div&gt;
                  &lt;h3 className="font-semibold p-4 text-center font-headline group-hover:text-primary transition-colors flex-grow"&gt;
                    {map.name}
                  &lt;/h3&gt;
                &lt;/CardContent&gt;
                {isPremium &amp;&amp; (
                    &lt;div className="border-t p-1 flex justify-end gap-1"&gt;
                        &lt;Button variant="ghost" size="icon" className="h-8 w-8" onClick={() =&gt; setMapToEdit(map)}&gt;
                            &lt;Edit className="h-4 w-4" /&gt;
                        &lt;/Button&gt;
                        &lt;Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() =&gt; setMapToDelete(map)}&gt;
                            &lt;Trash2 className="h-4 w-4" /&gt;
                        &lt;/Button&gt;
                    &lt;/div&gt;
                )}
              &lt;/Card&gt;
            ))}
          &lt;/div&gt;
      ) : (
        &lt;div className="text-center py-20 bg-card rounded-lg flex flex-col items-center border border-dashed border-border"&gt;
          &lt;Search className="w-16 h-16 md:w-20 md:h-20 text-muted-foreground/30 mb-6" /&gt;
          &lt;h2 className="text-2xl md:text-3xl font-headline font-bold mb-2"&gt;{t('noPropertiesFound')}&lt;/h2&gt;
          &lt;p className="text-muted-foreground mb-6 max-w-sm"&gt;{t('noPropertiesFoundDesc')}&lt;/p&gt;
        &lt;/div&gt;
      )}

      &lt;!-- Map Viewer Modal --&gt;
      &lt;Dialog open={!!selectedMap} onOpenChange={(isOpen) =&gt; !isOpen &amp;&amp; handleCloseModal()}&gt;
        &lt;DialogContent className="max-w-4xl w-full h-[90vh] flex flex-col p-2 sm:p-4"&gt;
           &lt;DialogHeader className="flex-shrink-0 flex-row items-center justify-between border-b pb-2 px-2 sm:px-4"&gt;
              &lt;DialogTitle className="text-lg font-headline truncate"&gt;{selectedMap?.name}&lt;/DialogTitle&gt;
               &lt;div className="flex items-center gap-2"&gt;
                    &lt;Button variant="outline" size="icon" onClick={() =&gt; setZoom(z =&gt; Math.max(0.5, z - 0.2))}&gt;
                        &lt;ZoomOut className="h-5 w-5" /&gt;
                    &lt;/Button&gt;
                    &lt;Button variant="outline" size="icon" onClick={() =&gt; setZoom(z =&gt; Math.min(3, z + 0.2))}&gt;
                        &lt;ZoomIn className="h-5 w-5" /&gt;
                    &lt;/Button&gt;
                     &lt;DialogClose asChild&gt;
                        &lt;Button variant="ghost" size="icon"&gt;&lt;X/&gt;&lt;/Button&gt;
                    &lt;/DialogClose&gt;
                &lt;/div&gt;
          &lt;/DialogHeader&gt;
          
          &lt;!-- Fixed scrollable container --&gt;
          &lt;div className="flex-grow bg-muted/20 rounded-md border overflow-auto"&gt;
            &lt;div className="p-4 min-h-full min-w-full flex items-center justify-center"&gt;
              {selectedMap &amp;&amp; (
                &lt;&gt;
                  {!imageDimensions &amp;&amp; (
                    &lt;div className="flex items-center justify-center"&gt;
                        &lt;Loader2 className="h-10 w-10 animate-spin text-primary" /&gt;
                    &lt;/div&gt;
                  )}
                  &lt;img
                      src={formatImageUrl(selectedMap.image)}
                      alt={selectedMap.name}
                      className="max-w-none rounded-md shadow-lg block"
                      style={{
                          width: imageDimensions ? `${imageDimensions.width * zoom}px` : 'auto',
                          height: imageDimensions ? `${imageDimensions.height * zoom}px` : 'auto',
                          visibility: imageDimensions ? 'visible' : 'hidden',
                          minWidth: imageDimensions ? `${imageDimensions.width * zoom}px` : 'auto',
                          minHeight: imageDimensions ? `${imageDimensions.height * zoom}px` : 'auto',
                      }}
                      onLoad={(e) =&gt; {
                          const img = e.currentTarget;
                          setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight });
                      }}
                  /&gt;
                &lt;/&gt;
              )}
            &lt;/div&gt;
          &lt;/div&gt;
        &lt;/DialogContent&gt;
      &lt;/Dialog&gt;
      
      &lt;!-- Delete Confirmation Dialog --&gt;
      &lt;AlertDialog open={!!mapToDelete} onOpenChange={(isOpen) =&gt; !isOpen &amp;&amp; setMapToDelete(null)}&gt;
          &lt;AlertDialogContent&gt;
              &lt;AlertDialogHeader&gt;
              &lt;AlertDialogTitle&gt;Delete Map&lt;/AlertDialogTitle&gt;
              &lt;AlertDialogDescription&gt;
                  Are you sure you want to delete the map "{mapToDelete?.name}"? This action cannot be undone.
              &lt;/AlertDialogDescription&gt;
              &lt;/AlertDialogHeader&gt;
              &lt;AlertDialogFooter&gt;
              &lt;AlertDialogCancel disabled={isDeleting}&gt;Cancel&lt;/AlertDialogCancel&gt;
              &lt;AlertDialogAction onClick={handleDeleteMap} disabled={isDeleting} className="bg-destructive hover:bg-destructive/90"&gt;
                  {isDeleting ? &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt; : null}
                  {isDeleting ? 'Deleting...' : 'Yes, delete'}
              &lt;/AlertDialogAction&gt;
              &lt;/AlertDialogFooter&gt;
          &lt;/AlertDialogContent&gt;
      &lt;/AlertDialog&gt;

      &lt;!-- Edit Map Dialog --&gt;
      &lt;Dialog open={!!mapToEdit} onOpenChange={(isOpen) =&gt; !isOpen &amp;&amp; setMapToEdit(null)}&gt;
          &lt;DialogContent&gt;
              &lt;DialogHeader&gt;
                  &lt;DialogTitle&gt;Edit Map&lt;/DialogTitle&gt;
              &lt;/DialogHeader&gt;
              &lt;form onSubmit={handleUpdateMapSubmit} className="grid gap-4 py-4"&gt;
                  &lt;div className="grid gap-2"&gt;
                      &lt;Label htmlFor="edit-map-name"&gt;Map Name&lt;/Label&gt;
                      &lt;Input id="edit-map-name" value={editedMapName} onChange={(e) =&gt; setEditedMapName(e.target.value)} required /&gt;
                  &lt;/div&gt;
                  &lt;div className="grid gap-2"&gt;
                      &lt;Label htmlFor="edit-map-file"&gt;Replace Map Image (Optional)&lt;/Label&gt;
                      &lt;Input id="edit-map-file" type="file" accept="image/*" onChange={(e) =&gt; setEditedMapFile(e.target.files?.[0] || null)} /&gt;
                  &lt;/div&gt;
              
                  &lt;DialogFooter className="mt-4"&gt;
                       &lt;DialogClose asChild&gt;
                            &lt;Button type="button" variant="secondary"&gt;Cancel&lt;/Button&gt;
                        &lt;/DialogClose&gt;
                      &lt;Button type="submit" disabled={isUpdating || !editedMapName}&gt;
                          {isUpdating &amp;&amp; &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt;}
                          {isUpdating ? 'Saving...' : 'Save Changes'}
                      &lt;/Button&gt;
                  &lt;/DialogFooter&gt;
              &lt;/form&gt;
          &lt;/DialogContent&gt;
      &lt;/Dialog&gt;
    &lt;/div&gt;
  );
}

    
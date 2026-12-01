import React from 'react';
import MainPageY from '../components/YOUNG-subpages/MainPageY';
import trenerImg from '../components/images/blank-profile-pic.webp';
import img1 from '../components/images/mladsi_pripravka_foto1.jpg';
import img2 from '../components/images/mladsi_pripravka_foto2.jpg';
import img3 from '../components/images/mladsi_pripravka.jpg';
import Transition from '../Transition'
import { Helmet } from 'react-helmet-async';

// Stránka Mladší Příprava - s komponentami a popiskem přes react-helmet, kde se data trenérů načítají odtud s arraye. Při úpravě je třeba přidat/odebrat jméno, obrázek nahrát a změnit pozici popřípadě. Pro aktualizaci dat z webu fotbal.cz se používá tato stránka -- ne v komponentě

const MladsiPriprava = () => {

  // Data jsou správná
  const treneri = [
      { jmeno: 'Pištínek Libor', pozice: 'Trenér', obrazek: trenerImg, telefon: '+420 774 551 870' }, { jmeno: 'Škvrnák Jan', pozice: 'Trenér', obrazek: trenerImg, telefon: '+420 604 478 653' }, { jmeno: 'Žáková Denisa', pozice: 'Hlavní vedoucí', obrazek: trenerImg, telefon: '+420 728 415 383' }
  ];

  const images = [img3, img1, img2];

  return (
    <>
    <Helmet>
    <title>SK Rozhovice - Mladší Přípravka</title>
        <meta
          name="description"
          content="Dorost SK Rozhovice - informace o týmu, trenérech, zápasech, statistikách a výsledcích.."
        />
        <meta
          name="keywords"
          content="SK Rozhovice, fotbal, sportovní klub, aktuality, kontakty"
        />
    </Helmet>
    <MainPageY
      title="MLADŠÍ PŘÍPRAVKA"
      zapasy='https://www.fotbal.cz/souteze/turnaje/hlavni/7913eabf-e52b-4114-861a-2c0300203c0a'
      statistiky="https://www.fotbal.cz/souteze/turnaje/stats/7913eabf-e52b-4114-861a-2c0300203c0a"
      tabulka="https://www.fotbal.cz/souteze/turnaje/table/7913eabf-e52b-4114-861a-2c0300203c0a"
      trener={treneri}
      galleryImages={images}
    />
    </>
  );
};

export default Transition(MladsiPriprava)

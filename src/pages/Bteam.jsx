import Transition from '../Transition'
import { Helmet } from 'react-helmet-async';
import MainCompo from '../components/BTeam/MainCompo';



const Ateam = () => {
  return (
    <>
    <Helmet>
    <title>SK Rozhovice - B-Tým</title>
        <meta
          name="description"
          content="B-Tým SK Rozhovice - informace o hráčích, trenérech, zápasech a výsledcích.."
        />
        <meta
          name="keywords"
          content="SK Rozhovice, fotbal, sportovní klub, aktuality, kontakty"
        />
    </Helmet>
    <div>
      <MainCompo />
    </div>
    </>
  )
}

export default Transition(Ateam)

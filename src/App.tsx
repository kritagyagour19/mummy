import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  Sparkles,
  CalendarDays,
  ChevronDown,
  Clock3,
  Globe2,
  Grid3X3,
  House,
  FolderOpen,
  MapPin,
  Orbit,
  Pencil,
  Plus,
  Printer,
  Users,
} from 'lucide-react'
import { type Client } from './core/birth'
import { saveRecord, type RecordEntry } from './core/clients'
import { language } from './data/terms'
import { Modal } from './presentation/Modal'
import { ClientEditor, ClientList } from './presentation/ClientEditor'
import { Astrology } from './presentation/Astrology'
import { Vastu } from './presentation/Vastu'
import { Numerology } from './presentation/Numerology'

const sample: Client = {
  name: 'Ananya Sharma',
  date: '1992-08-14',
  time: '10:35',
  place: { name: 'Jaipur, Rajasthan, India', latitude: 26.91962, longitude: 75.78781, zone: 'Asia/Kolkata' },
}
type Section = 'astro' | 'numbers' | 'vastu'
type Dialog = 'clients' | 'new' | 'edit'

export function App() {
  const [predictions, setPredictions] = useState(false)
  const [hi, setHi] = useState(false)
  const lang = useMemo(() => language(hi), [hi])
  const { t, dateLabel, timeLabel } = lang
  const [section, setSection] = useState<Section>('astro')
  const [client, setClient] = useState<Client & { id?: string }>(sample)
  const [modal, setModal] = useState<Dialog>()
  const [saveError, setSaveError] = useState(false)
  const [book, setBook] = useState(false)
  const vastu = section === 'vastu'
  const astro = section === 'astro'
  const missing = astro && !(client.place && client.time)
  const edit = () => setModal('edit')
  const close = () => {
    setModal(undefined)
    setSaveError(false)
  }
  const newClient = t('New client', 'नया क्लाइंट')
  const editLabel = t('Edit birth details', 'जन्म विवरण बदलें')
  const clients = t('Clients', 'क्लाइंट')

  useEffect(() => {
    document.documentElement.lang = hi ? 'hi' : 'en'
  }, [hi])

  function choose(c: Client | RecordEntry) {
    setClient(c)
    if (modal !== 'edit') setPredictions(false)
    if (!c.time) setSection('numbers')
    close()
    window.scrollTo(0, 0)
  }
  function submit(c: Client, persist: boolean) {
    if (!persist) {
      choose(c)
      return
    }
    try {
      choose(saveRecord(c, modal === 'edit' ? client.id : undefined))
    } catch {
      setSaveError(true)
    }
  }

  return (
    <>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <img width="43" height="43" alt="" src="./jyoti.svg" />
            Jyoti
          </div>
          <nav aria-label={t('Sections', 'अनुभाग')}>
            <button aria-current={astro ? 'page' : undefined} onClick={() => setSection('astro')}>
              <Orbit />
              {t('Astrology', 'ज्योतिष')}
            </button>
            <button
              aria-current={section === 'numbers' ? 'page' : undefined}
              onClick={() => setSection('numbers')}
            >
              <Grid3X3 />
              {t('Numerology', 'अंक ज्योतिष')}
            </button>
            <button aria-current={vastu ? 'page' : undefined} onClick={() => setSection('vastu')}>
              <House />
              {t('Vastu', 'वास्तु')}
            </button>
          </nav>
          <div className="bar-tools">
            {vastu ? (
              <button onClick={() => setBook(true)}>
                <FolderOpen />
                {t('Properties', 'संपत्तियाँ')}
              </button>
            ) : (
              <button onClick={() => setModal('clients')}>
                <Users />
                {clients}
              </button>
            )}
            <div className="picker language">
              <Globe2 />
              <select
                aria-label={t('Language', 'भाषा')}
                value={hi ? 'hi' : 'en'}
                onChange={(e) => setHi(e.target.value === 'hi')}
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
              </select>
              <ChevronDown />
            </div>
          </div>
        </div>
      </header>
      <main className="wrap">
        <Vastu
          active={vastu}
          lang={lang}
          suggestedClient={client === sample ? '' : client.name}
          book={book}
          closeBook={() => setBook(false)}
        />
        {!vastu && (
          <>
            <div className="profile">
              <div className="client-name">
                <div className="name-line">
                  <h1>{client.name}</h1>
                  {client === sample ? (
                    <span className="tag">{t('Sample', 'उदाहरण')}</span>
                  ) : !client.id ? (
                    <span className="tag">{t('Unsaved', 'सहेजा नहीं')}</span>
                  ) : null}
                  <button aria-label={editLabel} title={editLabel} className="icon-btn" onClick={edit}>
                    <Pencil size={16} />
                  </button>
                </div>
                <div className="birthline">
                  <span>
                    <CalendarDays />
                    {dateLabel(client.date)}
                  </span>
                  {client.time && (
                    <span>
                      <Clock3 />
                      {timeLabel(client.time)}
                    </span>
                  )}
                  {client.place && (
                    <span>
                      <MapPin />
                      {client.place.name}
                    </span>
                  )}
                </div>
              </div>
              <div className="actions">
                {!missing && (
                  <button className="secondary view-toggle" onClick={() => setPredictions(!predictions)}>
                    {predictions ? <ArrowLeft /> : <Sparkles />}
                    {predictions
                      ? astro
                        ? t('Kundli', 'कुंडली')
                        : t('Calculations', 'गणना')
                      : t('Predictions', 'फलादेश')}
                  </button>
                )}
                {!missing && (
                  <button className="secondary" onClick={() => window.print()}>
                    <Printer />
                    {t('Print', 'प्रिंट')}
                  </button>
                )}
                <button className="primary" onClick={() => setModal('new')}>
                  <Plus />
                  {newClient}
                </button>
              </div>
            </div>
            {missing ? (
              <section className="panel missing-info">
                <Orbit size={42} />
                <h2>{t('Complete the birth details', 'जन्म विवरण पूरा करें')}</h2>
                <p>
                  {t(
                    'A Kundli needs the local birth time and birthplace. Your numerology report is ready with the date alone.',
                    'कुंडली के लिए जन्म का समय और स्थान भरें। अंक ज्योतिष के लिए केवल तिथि पर्याप्त है।',
                  )}
                </p>
                <button className="primary" onClick={edit}>
                  {t('Add time and place', 'समय और स्थान भरें')}
                </button>
              </section>
            ) : astro ? (
              <Astrology client={client} lang={lang} predictions={predictions} />
            ) : (
              <Numerology
                key={client.id ?? client.date}
                client={client}
                lang={lang}
                predictions={predictions}
              />
            )}
          </>
        )}
      </main>
      <footer className="wrap">
        <span>{t('Calculations run on this device.', 'गणना इस डिवाइस पर होती है।')}</span>
        <span>
          {t('Adapted city data by', 'शहरों के आँकड़े')}{' '}
          <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">
            GeoNames
          </a>{' '}
          ·{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
            CC BY 4.0
          </a>
        </span>
      </footer>
      {modal && (
        <Modal
          key={modal}
          title={modal === 'new' ? newClient : modal === 'edit' ? editLabel : clients}
          closeLabel={t('Close', 'बंद करें')}
          onClose={close}
        >
          {modal === 'clients' ? (
            <ClientList
              {...lang}
              onChoose={choose}
              onDelete={(id) => {
                if (client.id === id) {
                  setClient(sample)
                  setPredictions(false)
                }
              }}
              onNew={() => setModal('new')}
            />
          ) : (
            <ClientEditor
              {...lang}
              initial={modal === 'edit' ? client : undefined}
              saved={modal === 'edit' && !!client.id}
              onlyNumbers={!astro}
              onSubmit={submit}
            />
          )}
          {saveError && (
            <p role="alert" className="error">
              {t(
                'Could not save. Check storage access and space in your browser.',
                'सहेज नहीं सके। ब्राउज़र में संग्रह की अनुमति और जगह जाँचें।',
              )}
            </p>
          )}
        </Modal>
      )}
    </>
  )
}

import React from 'react'
import './VenueSection.css'

const MAP_LINK = 'https://maps.app.goo.gl/Y2gPQhC1VbSVi7UT6'
const WAZE_LINK = 'https://waze.com/ul?ll=40.4082827%2C49.9287465&navigate=yes'

export default function VenueSection({ venueImg, dark }) {
  const d = dark ? 'dark' : ''
  return (
    <section className="venue-wrap">
      <p className={`sec-label ${d}`}>Mərasim Yeri</p>
      <div className="venue-img-wrap">
        <img src={venueImg} alt="Şərq Sarayı" className={`venue-img ${dark ? 'dark' : ''}`} />
        <div className="venue-fade" />
      </div>
      <div className={`venue-info ${d}`}>
        <p className={`venue-name ${d}`}>Şərq Sarayı</p>
        <p className={`venue-addr ${d}`}>✦ Şadlıq Sarayı, Bakı</p>
        <div className="venue-btns">
          <a href={MAP_LINK} target="_blank" rel="noopener noreferrer"
            className={`vbtn primary ${d}`}>🗺 Xəritədə göstər</a>
          <a href={WAZE_LINK} target="_blank" rel="noopener noreferrer"
            className={`vbtn outline ${d}`}>🧭 Waze</a>
        </div>
      </div>
    </section>
  )
}
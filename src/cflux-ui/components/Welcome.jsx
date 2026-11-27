import './Welcome.css';
import logo from '../assets/logo.png';
import bus from '../assets/bus.png';
import iconHistory from '../assets/icon-history.svg';
import iconCard from '../assets/icon-card.svg';
import iconRoutes from '../assets/icon-routes.svg';
import arrow from '../assets/arrow.svg';
import menu from '../assets/menu.svg';

/**
 * Welcome / landing screen — pixel-matched to Figma node 135:606
 * CFluxShuttle – https://www.figma.com/design/4AFbqtxZJ066mzkYAWfjSF
 */
export default function Welcome({ onGetStarted, onLearnMore, onMenu }) {
  return (
    <div className="cflux-welcome" data-node-id="135:606">
      <header className="cflux-welcome__header">
        <img
          className="cflux-welcome__logo"
          src={logo}
          alt="CFluxShuttle — Your Campus Shuttle, Simplified"
        />
        <button
          type="button"
          className="cflux-welcome__menu"
          aria-label="Open menu"
          onClick={onMenu}
        >
          <img src={menu} alt="" />
        </button>
      </header>

      <main className="cflux-welcome__body">
        <h1 className="cflux-welcome__title">
          <span className="cflux-welcome__title-line1">Smarter Rides.</span>
          <span className="cflux-welcome__title-line2">Easier Campus Life.</span>
        </h1>

        <p className="cflux-welcome__desc">
          Book your shuttle, get real-time updates,
          and move around campus with ease.
          Campus Flux Ride connects you to
          your destination - safely, conveniently,
          and on time.
        </p>

        <div className="cflux-welcome__actions">
          <button
            type="button"
            className="cflux-btn cflux-btn--primary"
            onClick={onGetStarted}
          >
            Get Started
            <img className="cflux-btn__arrow" src={arrow} alt="" />
          </button>
          <button
            type="button"
            className="cflux-btn cflux-btn--secondary"
            onClick={onLearnMore}
          >
            Learn More
          </button>
        </div>

        <div className="cflux-welcome__bus-wrap">
          <img
            className="cflux-welcome__bus"
            src={bus}
            alt="CFluxRide green campus shuttle"
          />
        </div>
      </main>

      <footer className="cflux-welcome__features">
        <div className="cflux-welcome__feature">
          <img src={iconHistory} alt="" />
          <span>
            Real-Time
            <br />
            Updates
          </span>
        </div>
        <div className="cflux-welcome__feature">
          <img src={iconCard} alt="" />
          <span>
            Cashless
            <br />
            Payment
          </span>
        </div>
        <div className="cflux-welcome__feature">
          <img src={iconRoutes} alt="" />
          <span>
            Multiple
            <br />
            Routes
          </span>
        </div>
      </footer>
    </div>
  );
}
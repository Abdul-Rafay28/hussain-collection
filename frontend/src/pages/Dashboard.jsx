  import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import '../styles/orderForm.css';
import { apiFetch } from "../config/api";



  function Dashboard() {

    const navigate = useNavigate();
    const [error, setError]=useState('');

    const today = new Date();
    const currentDay = today.toLocaleDateString('en-GB', { weekday: 'long' });
    const currentDate = today.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

    useEffect(() => {
      if (!error) return undefined;

      const timer = setTimeout(() => {
        setError('');
      }, 5000);

      return () => clearTimeout(timer);
    }, [error]);

  

    function addCustomer() {
      navigate('/addCustomer/orders');
    }

    function viewCustomer(){
      navigate('/Customers')
    }

    const logout = async ()=>{
      setError('');

      try {
        const result = await apiFetch("/logoutUser", {
          method: 'POST',
        });
        const res = await result.json();

        if(res.success){
          navigate('/login', {
            state: {
              logoutMessage: res.message || 'Logged out successfully.'
            }
          });
        }else {
          setError(res.message || 'Something went wrong. Please try again later.');
        }
      } catch (requestError) {
        console.error(requestError);
        setError('Unable to logout. Please try again later.');
      }
    }

    return (
      <main className="dashboard-page">
        {error && (
          <div className="order-workspace-toast-wrap" aria-live="assertive">
            <div className="order-workspace-toast order-workspace-toast--error" role="alert">
              <span className="order-workspace-toast__icon" aria-hidden="true">!</span>
              <span className="order-workspace-toast__content">
                <strong>Logout failed</strong>
                <span>{error}</span>
              </span>
            </div>
          </div>
        )}

        <div className="dashboard-frame">
          <aside className="sidebar">
            <div className="sidebar__brand">
              <div className="brand-logo brand-logo--light brand-logo--default">
                <img className="brand-logo__image" src="/hussain-logo-v2.svg" alt="Hussain Collection logo" />
                <span className="brand-logo__text">
                  <strong>
                    <span>Hussain</span>
                    <em>Collection</em>
                  </strong>
                  <small>Management Portal</small>
                </span>
              </div>
            </div>

            <nav className="sidebar__nav" aria-label="Management navigation">
              <button onClick={addCustomer} className="action-card" type="button">
                <span className="action-card__mark">AC</span>
                <span type="button" className="action-card__label">Add Customer</span>
                <span className="action-card__arrow" aria-hidden="true">&#8250;</span>
              </button>
              <button onClick={viewCustomer} className="action-card" type="button">
                <span className="action-card__mark">VC</span>
                <span  className="action-card__label">View Customers</span>
                <span className="action-card__arrow" aria-hidden="true">&#8250;</span>
              </button>
            </nav>

            <div className="sidebar__tailor-art" aria-hidden="true">
              <img src="/dashboard-tailor.png" alt="" />
            </div>

            <button onClick={logout} className="sidebar__logout" type="button">
              <span className="sidebar__logout-mark" aria-hidden="true">&#8594;</span>
              <span>Logout</span>
            </button>
          </aside>

          <section className="dashboard-main" aria-label="Hussain Collection dashboard">
            <div className="dashboard-home">
              <aside className="dashboard-datetime" aria-label="Dashboard date and time">
                <span className="dashboard-datetime__calendar" aria-hidden="true" />
                <span className="dashboard-datetime__date">
                  <strong>{currentDay}</strong>
                  <small>{currentDate}</small>
                </span>
                <span className="dashboard-datetime__divider" aria-hidden="true" />
                <span className="dashboard-datetime__clock" aria-hidden="true" />
                <span className="dashboard-datetime__time"></span>
              </aside>

              <section className="dashboard-welcome">
                <div className="dashboard-welcome__mark" aria-hidden="true">
                  <div className="brand-logo brand-logo--light brand-logo--default">
                    <img className="brand-logo__image" src="/hussain-logo-v2.svg" alt="Hussain Collection logo" />
                    <span className="brand-logo__text">
                      <strong>
                        <span>Hussain</span>
                        <em>Collection</em>
                      </strong>
                      <small>Management Panel</small>
                    </span>
                  </div>
                </div>

                <div className="dashboard-welcome__content">
                  <p className="dashboard-welcome__eyebrow">Welcome</p>
                  <h1 className="software-brand-heading">
                    <span className="software-brand-heading__hussain">Hussain</span>{' '}
                    <span className="software-brand-heading__collection">Collection</span>
                  </h1>
                  <p className="dashboard-welcome__subtitle">Tailoring Management Portal</p>
                  <span className="dashboard-welcome__line" aria-hidden="true" />
                  <p className="dashboard-welcome__description">
                    Manage customers, orders, measurements. 
                  </p>
                </div>
              </section>
            </div>
          </section>
        </div>
      </main>
    );
  }

  export default Dashboard;

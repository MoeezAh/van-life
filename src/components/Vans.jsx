import React from 'react';
import { Link, useSearchParams, useLoaderData } from 'react-router';
import { getVans } from '../api';

export function loader() {
  async function loadVans() {
    return await getVans();
  }

  return loadVans();
}

export default function Vans() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [vans, setVans] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);

  const typeFilter = searchParams.get('type');

  console.log(useLoaderData());

  React.useEffect(() => {
    async function loadVans() {
      setLoading(true);
      try {
        const data = await getVans();
        setVans(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    loadVans();
  }, []);

  const displayedVans = typeFilter
    ? (Array.isArray(vans) ? vans : []).filter((van) => van.type == typeFilter)
    : Array.isArray(vans)
    ? vans
    : [];

  const vanElements = displayedVans.map((van) => (
    <div key={van.id} className="van-tile">
      <Link
        to={van.id}
        state={{ search: searchParams.toString(), type: typeFilter }}
        aria-label={`View details for ${van.name} priced at ${van.price} per day.`}
      >
        <img src={van.imageUrl} />
        <div className="van-info">
          <p>{van.name}</p>
          <p>
            ${van.price}
            <span>/day</span>
          </p>
        </div>
        <i className={`van-type ${van.type} selected`}>{van.type}</i>
      </Link>
    </div>
  ));

  function genNewSearchParams(key, value) {
    const sp = new URLSearchParams(searchParams);

    if (value === null) sp.delete(key);
    else sp.set(key, value);

    return `?${sp.toString()}`;
  }

  function handleFilterChange(key, value) {
    setSearchParams((prevParams) => {
      if (value === null) prevParams.delete(key);
      else prevParams.set(key, value);

      return prevParams;
    });
  }

  if (loading) return <h1 aria-live="polite">Loading...</h1>;

  if (error)
    return <h1 aria-live="assertive">There was an error: {error.message}</h1>;

  return (
    <>
      <div className="van-list-container">
        <h1>Explore our van options</h1>
        <div className="van-list-filter-buttons">
          <button
            onClick={() => handleFilterChange('type', 'simple')}
            className={
              `van-type simple` + (typeFilter === 'simple' ? ' selected' : '')
            }
          >
            Simple
          </button>
          <button
            onClick={() => handleFilterChange('type', 'luxury')}
            className={
              `van-type luxury` + (typeFilter === 'luxury' ? ' selected' : '')
            }
          >
            Luxury
          </button>
          <button
            onClick={() => handleFilterChange('type', 'rugged')}
            className={
              `van-type rugged` + (typeFilter === 'rugged' ? ' selected' : '')
            }
          >
            Rugged
          </button>
          {typeFilter && (
            <button
              onClick={() => handleFilterChange('type', null)}
              className="van-type clear-filters"
            >
              Clear
            </button>
          )}

          {/* <Link to={genNewSearchParams("type", "simple")} className="van-type simple">Simple</Link>
        <Link to={genNewSearchParams("type", "luxury")} className="van-type luxury">Luxury</Link>
        <Link to={genNewSearchParams("type", "rugged")} className="van-type rugged">Rugged</Link>
        { typeFilter && <Link to={genNewSearchParams("type", null)} className="van-type clear-filters">Clear</Link> }*/}

          {/* <Link to="?type=simple" className="van-type simple">
            Simple
          </Link>
          <Link to="?type=luxury" className="van-type luxury">
            Luxury
          </Link>
          <Link to="?type=rugged" className="van-type rugged">
            Rugged
          </Link>
          <Link to="." className="van-type clear-filters">
            Clear
          </Link> */}
        </div>
        <div className="van-list">{vanElements}</div>
      </div>
    </>
  );
}

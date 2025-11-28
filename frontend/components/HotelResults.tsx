'use client';

interface Hotel {
  id: string;
  name: string;
  city: string;
  country: string;
  neighborhood?: string;
  price_per_night?: number;
  currency?: string;
  rating?: number;
  review_count?: number;
  distance_to_center_km?: number;
  tags?: string[];
  free_cancellation?: boolean;
  breakfast_included?: boolean;
  url?: string;
  image_url?: string;
}

interface HotelResultsProps {
  results: {
    hotels: Hotel[];
    runId: string;
    totalResults: number;
  };
}

export default function HotelResults({ results }: HotelResultsProps) {
  const { hotels, totalResults } = results;

  if (!hotels || hotels.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
        <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 12h.01M12 12h.01M12 12h.01M12 12h.01M12 12h.01M12 12h.01M12 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Results Found</h3>
        <p className="text-gray-600">Try adjusting your search criteria or try a different city</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Results Header */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Search Results</h2>
            <p className="text-gray-600 mt-1">
              Found {totalResults} propert{totalResults === 1 ? 'y' : 'ies'}
            </p>
          </div>
          <div className="bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-medium">
            ✓ Search Complete
          </div>
        </div>
      </div>

      {/* Hotel Cards */}
      <div className="grid gap-6">
        {hotels.map((hotel, index) => (
          <div
            key={hotel.id || index}
            className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100 overflow-hidden"
          >
            <div className="md:flex">
              {/* Image */}
              <div className="md:w-1/3">
                {hotel.image_url ? (
                  <img
                    src={hotel.image_url}
                    alt={hotel.name}
                    className="w-full h-64 md:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-64 md:h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                    <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="md:w-2/3 p-6">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{hotel.name}</h3>
                    <p className="text-sm text-gray-600">
                      {hotel.neighborhood && `${hotel.neighborhood}, `}
                      {hotel.city}, {hotel.country}
                    </p>
                  </div>
                  {hotel.price_per_night && (
                    <div className="text-right ml-4">
                      <div className="text-3xl font-bold text-blue-600">
                        ${hotel.price_per_night}
                      </div>
                      <div className="text-sm text-gray-600">per night</div>
                    </div>
                  )}
                </div>

                {/* Rating */}
                {hotel.rating && (
                  <div className="flex items-center mb-3">
                    <div className="flex items-center bg-blue-600 text-white px-3 py-1 rounded-lg mr-3">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="font-semibold">{hotel.rating.toFixed(1)}</span>
                    </div>
                    {hotel.review_count && (
                      <span className="text-sm text-gray-600">
                        ({hotel.review_count.toLocaleString()} reviews)
                      </span>
                    )}
                  </div>
                )}

                {/* Tags */}
                {hotel.tags && hotel.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {hotel.tags.slice(0, 4).map((tag, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Badges */}
                <div className="flex flex-wrap gap-3 mb-4">
                  {hotel.free_cancellation && (
                    <div className="flex items-center text-sm text-green-700">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Free Cancellation
                    </div>
                  )}
                  {hotel.breakfast_included && (
                    <div className="flex items-center text-sm text-green-700">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Breakfast Included
                    </div>
                  )}
                  {hotel.distance_to_center_km && (
                    <div className="flex items-center text-sm text-gray-600">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {hotel.distance_to_center_km.toFixed(1)} km from center
                    </div>
                  )}
                </div>

                {/* View Button */}
                {hotel.url && (
                  <a
                    href={hotel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                  >
                    View Details
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

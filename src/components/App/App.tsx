import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useState, type ComponentType } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import ReactPaginateModule, { type ReactPaginateProps } from 'react-paginate';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import Loader from '../Loader/Loader';

import { searchFilms } from '../../services/movieService';
import type { Movie } from '../../types/movie';
import MovieGrid from '../MovieGrid/MovieGrid';
import MovieModal from '../MovieModal/MovieModal';
import SearchBar from '../SearchBar/SearchBar';
import css from './App.module.css';

interface MoviesResponse {
  page: number;
  results: Movie[];
  total_pages: number;
}

type ModuleWidthDefault<T> = { default: T };

const ReactPaginate = (
  ReactPaginateModule as unknown as ModuleWidthDefault<
    ComponentType<ReactPaginateProps>
  >
).default;

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const openModal = (movie: Movie) => {
    setSelectedMovie(movie);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedMovie(null);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const { data, isLoading, isError, isSuccess } = useQuery<MoviesResponse>({
    queryKey: ['FilmsKey', searchQuery, currentPage],
    queryFn: () => searchFilms(searchQuery, currentPage),
    enabled: searchQuery !== '',
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    if (!isLoading && data && data.results.length === 0 && searchQuery) {
      toast.error('No movies found for your request.');
    }
  }, [data, isLoading, searchQuery]);

  const totalPages = data?.total_pages ?? 0;

  return (
    <div className={css.app}>
      <SearchBar onSubmit={handleSearch} />
      {isSuccess && totalPages > 0 && (
        <ReactPaginate
          pageCount={totalPages}
          pageRangeDisplayed={5}
          marginPagesDisplayed={1}
          onPageChange={({ selected }) => setCurrentPage(selected + 1)}
          forcePage={currentPage - 1}
          containerClassName={css.pagination}
          activeClassName={css.active}
          nextLabel="→"
          previousLabel="←"
        />
      )}

      {isLoading && <Loader />}
      {isError && <ErrorMessage />}

      <Toaster position="top-center" reverseOrder={false} />
      {isSuccess && <MovieGrid movies={data.results} onSelect={openModal} />}
      {isModalOpen && selectedMovie && (
        <MovieModal onClose={closeModal} movie={selectedMovie} />
      )}
    </div>
  );
}

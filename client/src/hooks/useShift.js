import { useSelector, useDispatch } from 'react-redux';
import { fetchCurrentShift, openShift, closeShift, setShowOpenModal } from '../features/shift/shiftSlice';

export const useShift = () => {
  const dispatch = useDispatch();
  const shift = useSelector((state) => state.shift);

  return {
    ...shift,
    fetchShift: () => dispatch(fetchCurrentShift()),
    openShift: (cash) => dispatch(openShift(cash)),
    closeShift: (cash) => dispatch(closeShift(cash)),
    setShowOpenModal: (show) => dispatch(setShowOpenModal(show)),
  };
};

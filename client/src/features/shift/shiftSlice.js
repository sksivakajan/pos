import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosInstance';

export const fetchCurrentShift = createAsyncThunk('shift/current', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/shifts/current');
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message);
  }
});

export const openShift = createAsyncThunk('shift/open', async (openingCash, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/shifts/open', { openingCash });
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to open shift');
  }
});

export const closeShift = createAsyncThunk('shift/close', async (closingCash, { rejectWithValue }) => {
  try {
    const { data } = await api.put('/shifts/close', { closingCash });
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to close shift');
  }
});

const shiftSlice = createSlice({
  name: 'shift',
  initialState: {
    current: null,
    loading: false,
    error: null,
    showOpenModal: false,
  },
  reducers: {
    setShowOpenModal: (state, action) => {
      state.showOpenModal = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentShift.fulfilled, (state, action) => {
        state.current = action.payload;
        state.showOpenModal = !action.payload;
      })
      .addCase(fetchCurrentShift.rejected, (state) => {
        state.current = null;
        state.showOpenModal = true;
      })
      .addCase(openShift.fulfilled, (state, action) => {
        state.current = action.payload;
        state.showOpenModal = false;
      })
      .addCase(closeShift.fulfilled, (state) => {
        state.current = null;
        state.showOpenModal = true;
      });
  },
});

export const { setShowOpenModal } = shiftSlice.actions;
export default shiftSlice.reducer;

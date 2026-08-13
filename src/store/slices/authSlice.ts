import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AuthUser } from '../../types/user';

type AuthState = {
  user: AuthUser | null;
  bootstrapping: boolean;
};

const initialState: AuthState = {
  user: null,
  bootstrapping: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload;
      state.bootstrapping = false;
    },
    setBootstrapping(state, action: PayloadAction<boolean>) {
      state.bootstrapping = action.payload;
    },
  },
});

export const { setUser, setBootstrapping } = authSlice.actions;
export default authSlice.reducer;

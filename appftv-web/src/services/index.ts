import { demoBookingService } from './demoBookingService';
import { graphqlBookingService } from './graphqlBookingService';

/** Trocar entre demonstração e API não exige alterar componentes. */
export const isDemoMode = import.meta.env.VITE_DATA_SOURCE !== 'api';
export const bookingService = isDemoMode ? demoBookingService : graphqlBookingService;

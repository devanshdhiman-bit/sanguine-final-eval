import appConfig from '../appConfig';
import { createLocalCollection } from './localAdapter';
import { createRestCollection } from './restAdapter';

// One switch decides where data lives. Pages only ever import these named APIs.
const makeCollection = appConfig.dataSource === 'rest' ? createRestCollection : createLocalCollection;

export const donorsApi = makeCollection('donors');
export const requestsApi = makeCollection('requests');
export const campsApi = makeCollection('camps');
export const registrationsApi = makeCollection('registrations');
export const banksApi = makeCollection('banks');
export const messagesApi = makeCollection('messages');

export const isRestMode = appConfig.dataSource === 'rest';

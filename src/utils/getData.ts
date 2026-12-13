import fetchGamesFromSheet from './fetchGamesFromSheet';

import type { IFinalEntry } from './fetchGamesFromSheet';

var browser = browser || chrome;

const VERSION_STORAGE_KEY = 'gog-2nd-helper-data-version';
const DATA_STORAGE_KEY = 'gog-2nd-helper-data';
const LAST_FETCHED_STORAGE_KEY = 'gog-2nd-helper-last-fetched';

const ONE_SECOND = 1000;
const ONE_MINUTE = ONE_SECOND * 60;
const ONE_HOUR = ONE_MINUTE * 60;
const SIX_HOURS = ONE_HOUR * 6;
const ONE_DAY = ONE_HOUR * 24;
const MAX_DATA_AGE = SIX_HOURS;

const getStorageData = async () => {
	try {
		const lastFetchedObj = await browser.storage.local.get(
			LAST_FETCHED_STORAGE_KEY
		);

		const lastFetched = lastFetchedObj?.[LAST_FETCHED_STORAGE_KEY];

		if (
			typeof lastFetched !== 'number' ||
			Date.now() - lastFetched >= MAX_DATA_AGE
		) {
			return null;
		}

		const storageDataObj =
			await browser.storage.local.get(DATA_STORAGE_KEY);

		const storageData = storageDataObj[DATA_STORAGE_KEY];

		return storageData;
	} catch (error) {
		return null;
	}
};

const setStorageData = async (data) => {
	const dataToStore = {
		[LAST_FETCHED_STORAGE_KEY]: Date.now(),
		[DATA_STORAGE_KEY]: data,
	};

	await browser.storage.local.set(dataToStore);
};

const getAddonVersionsDiffer = async () => {
	const currentVersion = await browser.runtime.getManifest().version;
	const storedVersion = (
		await browser.storage.local.get(VERSION_STORAGE_KEY)
	)?.[VERSION_STORAGE_KEY];

	return currentVersion !== storedVersion;
};

const setCurrentAddonVersion = async () => {
	const currentVersion = await browser.runtime.getManifest().version;
	const dataToStore = {
		[VERSION_STORAGE_KEY]: currentVersion,
	};

	await browser.storage.local.set(dataToStore);
};

const getData = async () => {
	const storedData = (await getStorageData()) as Record<string, IFinalEntry>;

	const versionDiffers = await getAddonVersionsDiffer();

	if (versionDiffers) {
		await setCurrentAddonVersion();
	} else if (storedData) {
		return storedData;
	}

	const newData = await fetchGamesFromSheet();

	if (newData) {
		await setStorageData(newData);
	}

	return newData;
};

export default getData;

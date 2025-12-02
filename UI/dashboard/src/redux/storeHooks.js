import { useDispatch, useSelector } from "react-redux";
import { updateHomeField, updateLocationField, updateAnalyticsField, updateTrafficField } from "./uireducer";
export const useAppDispatch = () => useDispatch();
export const useAppSelector = useSelector;
export const useHomeState = (key) => {
    const dispatch = useAppDispatch();
    const value = useAppSelector((state) => state.ui.homeView[key]);
    const setValue = (val) => {
        dispatch(updateHomeField({ key, value: val }));
    };
    return [value, setValue];
};
export const useLocationState = (key) => {
    const dispatch = useAppDispatch();
    const value = useAppSelector((state) => state.ui.locationView[key]);
    const setValue = (val) => {
        dispatch(updateLocationField({ key, value: val }));
    };
    return [value, setValue];
};
export const useAnalyticsState = (key) => {
    const dispatch = useAppDispatch();
    const value = useAppSelector((state) => state.ui.analyticsView[key]);
    const setValue = (val) => {
        dispatch(updateAnalyticsField({ key, value: val }));
    };
    return [value, setValue];
};
export const useTrafficState = (key) => {
    const dispatch = useAppDispatch();
    const value = useAppSelector((state) => state.ui.trafficView[key]);
    const setValue = (val) => {
        dispatch(updateTrafficField({ key, value: val }));
    };
    return [value, setValue];
};

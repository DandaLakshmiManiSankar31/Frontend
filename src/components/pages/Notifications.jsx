import React, { useEffect, useState } from 'react'
import RequestAndProposal from '../UI/notification/RequestAndProposal';
import {axiosInstance} from '@config/axiosconfig';
import { GET_NOTIFICATIONS, NOTIFICATION_HAS_READ_STATUS } from '../../config';
import { useSelector } from 'react-redux';
import CollabRequest from '../UI/notification/CollabRequest';
import Title from '../UI/patiententry/Title';
import HorizontalLine from '../Universal/HorizontalLine';
import CollabApproval from '../UI/notification/CollabApproval';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import NoNotification from "../../assets/icons/no-notification.svg"
import AntSpinner from '../Universal/AntSpinner';

const notiTags = ['COLAB_REQUEST', 'UPDATE_REQUEST', 'COLAB_APPROVED', 'COLAB_DECLINED', 'NEW_INVOICE', 'PAYMENT_REMINDER', 'PAYMENT_SUCCESSFUL'];

const errorNotify = () => toast.error("Something went wrong, Try again later!");

const Notifications = () => {

    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState([]);
    const [isReadStatusNotiLoading, setIsReadStatusNotiLoading] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const getNotifications = async () => {
        setIsLoading(true);
        try {
            const { data } = await axiosInstance.get(GET_NOTIFICATIONS, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            setNotifications(data.data);

        } catch (error) {
            console.log(error)
        } finally {
            setIsLoading(false);
        }
    }

    const updateNotificationStatus = async (notification_uid, dataForRedirectingPage, to) => {
        setIsReadStatusNotiLoading(true);
        try {
            const { data } = await axiosInstance.get(`${NOTIFICATION_HAS_READ_STATUS}?notification_uid=${notification_uid}`, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            if (data.status) {
                if (dataForRedirectingPage) {
                    navigate(to, {
                        state: {
                            sender_uid: dataForRedirectingPage.sender_uid,
                            receiver_uid: dataForRedirectingPage.receiver_uid,
                            big_lab_name: dataForRedirectingPage.notification_data.lab,
                            small_lab_name: dataForRedirectingPage.notification_data.center,
                        },
                    });
                } else {
                    getNotifications();
                }
            }

        } catch (error) {
            console.log(error);
            errorNotify();
        } finally {
            setIsReadStatusNotiLoading(false);
        }

    }

    useEffect(() => {
        if (authToken) {
            getNotifications();
        }
    }, [authToken]);

    if (isLoading) {
        return (
            <AntSpinner />
        )
    }

    return (
        <div className='px-8 bg-white'>
            <Title title={"Notification"} />
            <HorizontalLine />
            <div className='flex flex-col gap-4 mt-4'>
                {!notifications.length &&
                    <div>
                        <img src={NoNotification} alt="" className='mx-auto w-8 h-8' />
                        <p className='text-center text-lg mt-4 text-slate-500'>No Notifications Found !</p>
                    </div>
                }
                {notifications.map((item, index) => {
                    if (item.notification_tag === 'COLAB_REQUEST') {
                        return (
                            <CollabRequest data={item} key={item.notification_uid} to={"/previewdiscountedmenu"} getNotifications={getNotifications} updateNotificationStatus={updateNotificationStatus} isLoading={isReadStatusNotiLoading} />
                        )
                    }
                    else if (item.notification_tag === "COLAB_APPROVED") {
                        return (
                            <CollabApproval data={item} key={item.notification_uid} getNotifications={getNotifications} updateNotificationStatus={updateNotificationStatus} isLoading={isReadStatusNotiLoading} />
                        )
                    }
                })}
            </div>
        </div>
    )
}

export default Notifications
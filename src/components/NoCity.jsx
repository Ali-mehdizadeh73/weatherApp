import React from 'react'

function NoCity() {
    return (
        <div id="modal-screen" class="hide">
            <div id="modal-content">
                <div id="danger-icon">
                    <i class="fa-solid fa-exclamation"></i>
                </div>
                <p id="modal-title">یافت نشد !</p>
                <p id="modal-caption">متاسفانه شهر مدنظر شما پیدا نشد !</p>

                <div id="modal-footer">
                    <button id="close-btn">تایید</button>
                </div>
            </div>
        </div>
    )
}

export default NoCity;

import React from 'react'

import classes from '../../style/ErrorUI.module.css';

const ErrorUI = () => {
  return (
    <section className={classes.errorContainer}>
        <span>404 Error</span>
    </section>
  )
}

export default ErrorUI
'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { ReactNode } from 'react'
import { pageVariants } from '@/utils/animations'

interface PageTransitionProps {
  children: ReactNode
  className?: string
  style?: React.CSSProperties
}

export default function PageTransition({ children, className, style }: PageTransitionProps) {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageVariants}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  )
}

// Higher order component for easy page wrapping
export function withPageTransition<P extends object>(
  Component: React.ComponentType<P>
) {
  return function WrappedComponent(props: P) {
    return (
      <PageTransition>
        <Component {...props} />
      </PageTransition>
    )
  }
}

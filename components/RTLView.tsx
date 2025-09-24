import React from "react"
import { View, ViewProps, StyleSheet } from "react-native"
import { useLanguage } from "../contexts/LanguageContext"

interface RTLViewProps extends ViewProps {
  children: React.ReactNode
}

export const RTLView: React.FC<RTLViewProps> = ({
  children,
  style,
  ...props
}) => {
  const { isRTL } = useLanguage()

  return (
    <View style={[{ direction: isRTL ? "rtl" : "ltr" }, style]} {...props}>
      {children}
    </View>
  )
}

export const RTLRow: React.FC<RTLViewProps> = ({
  children,
  style,
  ...props
}) => {
  const { isRTL } = useLanguage()

  return (
    <View
      style={[
        styles.row,
        {
          direction: isRTL ? "rtl" : "ltr",
          flexDirection: isRTL ? "row-reverse" : "row",
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
})
